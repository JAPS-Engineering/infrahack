#!/usr/bin/env python3
"""Scraper del SEIA: busca proyectos, lista documentos de un expediente,
descarga los relevantes (pronunciamientos, ICSARA, anexos PAC) y los pasa a texto.

Uso:
  python3 -m infrahack.seia buscar "Zaldivar" [--eia] [--aprobado] [--desde 01/01/2018]
  python3 -m infrahack.seia documentos 2159410455
  python3 -m infrahack.seia descargar 2159410455
"""
import argparse
import csv
import html
from html.parser import HTMLParser
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

BASE = "https://seia.sea.gob.cl"
UA = "Mozilla/5.0 (X11; Linux x86_64)"
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
PAUSA = 1.0

_ultimo = 0.0


def http(url, data=None, timeout=180):
    """GET/POST con pausa mínima entre pedidos. Devuelve (bytes, content_type, url_final)."""
    global _ultimo
    espera = PAUSA - (time.time() - _ultimo)
    if espera > 0:
        time.sleep(espera)
    body = urllib.parse.urlencode(data, doseq=True).encode() if data else None
    req = urllib.request.Request(url, data=body, headers={"User-Agent": UA})
    for intento in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                _ultimo = time.time()
                return r.read(), r.headers.get("Content-Type", ""), r.geturl()
        except Exception as e:  # noqa: BLE001
            if intento == 2:
                raise
            print(f"  reintento {intento + 1} {url}: {e}", file=sys.stderr)
            time.sleep(5 * (intento + 1))


def texto_celda(s):
    s = re.sub(r"<[^>]+>", " ", s)
    return html.unescape(re.sub(r"\s+", " ", s)).strip()


# ---------------------------------------------------------------- búsqueda

def buscar(nombre="", eia=True, aprobado=False, sector=None, desde="", hasta="", limit=100):
    datos = {
        "nombre": nombre,
        "tipoPresentacion": "EIA" if eia else "Ambos",
        "PresentacionMin": desde,
        "PresentacionMax": hasta,
        "limit": limit,
    }
    if aprobado:
        datos["projectStatus"] = "4"
    if sector:
        datos["sectores_economicos"] = str(sector)
    res, pagina = [], 1
    while True:
        datos["offset"] = pagina
        for intento in range(6):
            raw, _, _ = http(f"{BASE}/busqueda/buscarProyectoResumenAction.php", datos)
            try:
                d = json.loads(raw.decode("latin1"))
                break
            except json.JSONDecodeError:  # desafío anti-bot u error transitorio
                time.sleep(10 * (intento + 1))
        else:
            raise RuntimeError("la búsqueda del SEIA no devolvió JSON tras 6 intentos")
        filas = d.get("data") or []
        res.extend(filas)
        total = int(d.get("recordsTotal") or 0)
        if not filas or len(res) >= total:
            break
        pagina += 1
    return res


# ---------------------------------------------------------------- documentos

COLS = ["n", "numero", "folio", "tipo", "emisor", "destinatario", "fecha", "url", "urls_extra"]


def documentos(id_exp, intentos=4):
    """Lista de documentos del expediente. Si el SEIA responde vacío (desafío anti-bot), reintenta y nunca
    sobrescribe una lista previa no vacía con una vacía."""
    previo = DATA / "meta" / str(id_exp) / "documentos.csv"
    for k in range(intentos):
        filas = _documentos(id_exp)
        if filas:
            break
        time.sleep(15 * (k + 1))
    if not filas and previo.exists():
        viejas = list(csv.DictReader(open(previo, encoding="utf8")))
        if viejas:
            print(f"  aviso: el SEIA devolvió 0 documentos para {id_exp}; se conserva la lista previa ({len(viejas)})",
                  file=sys.stderr, flush=True)
            return viejas
    return _guardar_documentos(id_exp, filas)


def _documentos(id_exp):
    raw, _, _ = http(f"{BASE}/expediente/xhr_expediente2.php?id_expediente={id_exp}")
    s = raw.decode("latin1")
    filas = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)
        if len(tds) < 7:
            continue
        celdas = [texto_celda(c) for c in tds]
        links = []
        for l in re.findall(r"""href=['"]([^'"]+)['"]""", r) + re.findall(r"window\.open\('([^']+)'", r):
            l = urllib.parse.urljoin(BASE + "/expediente/", html.unescape(l))
            if l not in links and not l.startswith("javascript"):
                links.append(l)
        filas.append({
            "n": celdas[0], "numero": celdas[1], "folio": celdas[2], "tipo": celdas[3],
            "emisor": celdas[4], "destinatario": celdas[5], "fecha": celdas[6],
            "url": links[0] if links else "", "urls_extra": " ".join(links[1:]),
        })
    return filas


def _guardar_documentos(id_exp, filas):
    out = DATA / "meta" / str(id_exp)
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "documentos.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        w.writeheader()
        w.writerows(filas)
    return filas


def fecha(f):
    for fmt in ("%d/%m/%Y %H:%M:%S", "%d/%m/%Y"):
        try:
            return datetime.strptime(f.strip(), fmt)
        except ValueError:
            pass
    return None


def clase(tipo):
    t = tipo.lower()
    if "icsara" in t and "informe consolidado" in t:
        return "ICSARA"
    if t.startswith("oficio pronunciamiento") and "conforme" in t:
        return "CONFORME"
    if t.startswith("oficio pronunciamiento"):
        return "OBSERVACIONES"
    if "participaci" in t and ("anexo" in t or "observaciones" in t):
        return "PAC"
    # documentos finales para la permisología (PAS): RCA, ICE y certificados PAS
    if t.startswith("resolución de calificación ambiental") or t.startswith("resolucion de calificacion ambiental"):
        return "RCA"
    if t.startswith("informe consolidado de la evaluaci") and "icsara" not in t:
        return "ICE"
    if t.startswith("certificado pas"):
        return "CERT_PAS"
    return None


FINALES = ("RCA", "ICE", "CERT_PAS")


def relevantes(filas):
    """Filtra documentos relevantes y asigna ronda.

    Ronda de un oficio = 1 + número de Adendas presentadas antes de él (comenta el
    último documento del titular: EIA -> 1, Adenda -> 2, ...). Los oficios sobre
    la última Adenda (que alimentan el ICE y no un ICSARA) quedan fuera.
    Un anexo PAC se asigna al último ICSARA emitido antes de él.
    `tardio` = el oficio llegó después del ICSARA de su ronda.
    """
    icsaras = sorted(fecha(f["fecha"]) for f in filas if clase(f["tipo"]) == "ICSARA")
    adendas = sorted(fecha(f["fecha"]) for f in filas if f["tipo"].lower().startswith("adenda"))
    sel = []
    for f in filas:
        c = clase(f["tipo"])
        if not c:
            continue
        fd = fecha(f["fecha"])
        if c in FINALES:  # no pertenecen a una ronda de ICSARA
            sel.append({**f, "clase": c, "ronda": "final", "tardio": ""})
            continue
        if c == "ICSARA":
            ronda = icsaras.index(fd) + 1
        elif c == "PAC":
            ronda = sum(1 for fi in icsaras if fi <= fd) or 1
        else:
            ronda = 1 + sum(1 for fa in adendas if fa <= fd)
        if ronda > len(icsaras):
            continue
        tardio = c in ("OBSERVACIONES", "CONFORME") and fd > icsaras[ronda - 1]
        sel.append({**f, "clase": c, "ronda": ronda, "tardio": "si" if tardio else ""})
    return sel


# ---------------------------------------------------------------- descarga

def nombre_archivo(f):
    folio = re.sub(r"[^0-9A-Za-z-]", "_", f["folio"]) or f"n{f['n']}"
    em = re.sub(r"[^0-9A-Za-z]+", "_", f["emisor"])[:40].strip("_")
    return f"r{f['ronda']}_{f['clase']}_{folio}_{em}"


class _Texto(HTMLParser):
    BLOQUES = {"br", "p", "div", "tr", "li", "h1", "h2", "h3", "h4", "h5", "table"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        elif tag in self.BLOQUES:
            self.out.append("\n")
        elif tag == "td":
            self.out.append(" \t")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)
        elif tag in self.BLOQUES:
            self.out.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


def html_a_texto(raw):
    """HTML -> texto. Usa HTMLParser (no regex) para no perder '<' literales como 'entre 0 y <5 m'."""
    p = _Texto()
    p.feed(raw.decode("latin1", errors="replace"))
    t = "".join(p.out)
    t = re.sub(r"[ \t]+\n", "\n", t)
    return re.sub(r"\n\s*\n+", "\n\n", t).strip()


def links_pdf(raw, base):
    s = raw.decode("latin1", errors="replace")
    out = []
    for l in re.findall(r"""(?:href|src)=['"]([^'"]+)['"]""", s):
        l = urllib.parse.urljoin(base, html.unescape(l))
        l = urllib.parse.quote(l, safe=":/?&=%#")
        if re.search(r"\.(jpe?g|png|gif|bmp|tiff?|docx?|xlsx?|kmz|zip|rar)$", l, re.I):
            continue
        if re.search(r"firma\.sea\.gob\.cl/publicaciones|seia\.sea\.gob\.cl/archivos/", l, re.I):  # solo anexos del SEIA
            if l not in out:
                out.append(l)
    return out


def bajar(u, nombre, raw_dir, txt_dir, visitados):
    """Descarga u. PDF -> pdftotext; HTML (infofirma) -> texto + sigue enlaces a PDF como anexos.
    Devuelve lista de nombres generados."""
    if u in visitados:
        return []
    visitados.add(u)
    txt = txt_dir / (nombre + ".txt")
    previos = sorted(raw_dir.glob(nombre + ".*"))
    if previos and txt.exists():
        return [nombre]
    try:
        data, ct, final = http(u, timeout=120)
    except Exception as e:  # noqa: BLE001
        print(f"    ERROR {u}: {e}", file=sys.stderr, flush=True)
        return []
    if data.startswith(b"%PDF"):
        dest = raw_dir / (nombre + ".pdf")
        dest.write_bytes(data)
        subprocess.run(["pdftotext", "-layout", str(dest), str(txt)], stderr=subprocess.DEVNULL, check=False)
        print(f"    {nombre}.pdf ({len(data) // 1024} KB)", flush=True)
        return [nombre]
    if b"eval(function(p,a,c,k,e,d)" in data[:3000]:
        print(f"    desafío anti-bot, reintentar más tarde: {u}", file=sys.stderr, flush=True)
        visitados.discard(u)
        return []
    dest = raw_dir / (nombre + ".html")
    dest.write_bytes(data)
    texto = html_a_texto(data)
    generados = []
    if len(texto) > 300:
        txt.write_text(texto, encoding="utf8")
        generados.append(nombre)
        print(f"    {nombre}.html ({len(texto)} chars)", flush=True)
    for i, l in enumerate(links_pdf(data, final), 1):
        generados += bajar(l, f"{nombre}_anexo{i}", raw_dir, txt_dir, visitados)
    if not generados:
        print(f"    sin contenido ({ct}) {u}", file=sys.stderr, flush=True)
    return generados


def descargar(id_exp):
    filas = documentos(id_exp)
    sel = relevantes(filas)
    raw_dir = DATA / "raw" / str(id_exp)
    txt_dir = DATA / "text" / str(id_exp)
    raw_dir.mkdir(parents=True, exist_ok=True)
    txt_dir.mkdir(parents=True, exist_ok=True)
    indice = []
    for k, f in enumerate(sel, 1):
        base = nombre_archivo(f)
        print(f"[{k}/{len(sel)}] {base}", flush=True)
        visitados, archivos = set(), []
        for i, u in enumerate([f["url"]] + f["urls_extra"].split()):
            if u:
                archivos += bajar(u, base if i == 0 else f"{base}_extra{i}", raw_dir, txt_dir, visitados)
        indice.append({**f, "archivos": " ".join(archivos)})
    out = DATA / "meta" / str(id_exp) / "relevantes.csv"
    with open(out, "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=COLS + ["clase", "ronda", "tardio", "archivos"])
        w.writeheader()
        w.writerows(indice)
    print(f"{len(indice)} documentos relevantes -> {out}")
    if not os.environ.get("SEIA_SIN_OCR"):
        ocr_pendientes(id_exp)
    return indice


MIN_CHARS_PAG = 400
VENV_OCR = ROOT / ".venv-ocr" / "bin" / "python"


def ocr_pendientes(id_exp, modelo=None):
    """Pasa por OCR (ocr.py, GPU) los PDF cuyo texto tiene < MIN_CHARS_PAG caracteres por página.
    Sobrescribe el .txt y deja marca en data/text/<id>/ocr.log."""
    raw_dir = DATA / "raw" / str(id_exp)
    txt_dir = DATA / "text" / str(id_exp)
    pend = []
    for pdf in sorted(raw_dir.glob("*.pdf")):
        txt = txt_dir / (pdf.stem + ".txt")
        info = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout
        m = re.search(r"Pages:\s+(\d+)", info)
        pags = int(m.group(1)) if m else 1
        chars = len(txt.read_text(encoding="utf8", errors="replace").strip()) if txt.exists() else 0
        log = txt_dir / "ocr.log"
        ya = log.exists() and pdf.stem in log.read_text(encoding="utf8")
        if chars / pags < MIN_CHARS_PAG and not ya:
            pend.append(pdf)
    if not pend:
        print("OCR: nada pendiente")
        return []
    if not VENV_OCR.exists():
        print(f"OCR: {len(pend)} PDF escaneados, pero falta el entorno {VENV_OCR}", file=sys.stderr)
        return pend
    # por defecto inkling (API, rápido y en paralelo); LightOn local si no hay API o SEIA_OCR=lighton
    modelo = modelo or os.environ.get("SEIA_OCR") or ("inkling" if os.environ.get("OPENAI_API_KEY") else "lighton")
    print(f"OCR: {len(pend)} PDF escaneados con {modelo}", flush=True)
    if modelo == "inkling":
        cmd = [str(VENV_OCR), "-m", "infrahack.ocr_api", str(txt_dir)]
    else:
        cmd = [str(VENV_OCR), "-m", "infrahack.ocr", "--modelo", modelo, str(txt_dir)]
    subprocess.run(cmd + [str(x) for x in pend], check=True)
    with open(txt_dir / "ocr.log", "a", encoding="utf8") as fh:
        for x in pend:
            fh.write(f"{x.stem}\t{modelo}\n")
    return pend


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    b = sp.add_parser("buscar")
    b.add_argument("nombre", nargs="?", default="")
    b.add_argument("--todos", action="store_true", help="EIA y DIA")
    b.add_argument("--aprobado", action="store_true")
    b.add_argument("--sector", type=int)
    b.add_argument("--desde", default="")
    b.add_argument("--hasta", default="")
    for c in ("documentos", "descargar", "ocr"):
        p = sp.add_parser(c)
        p.add_argument("id")
    a = ap.parse_args()
    if a.cmd == "buscar":
        for x in buscar(a.nombre, not a.todos, a.aprobado, a.sector, a.desde, a.hasta):
            print(x["EXPEDIENTE_ID"], "|", x["WORKFLOW_DESCRIPCION"], "|", x["EXPEDIENTE_NOMBRE"], "|",
                  x.get("FECHA_PRESENTACION_FORMAT"), "|", x.get("ESTADO_PROYECTO"))
    elif a.cmd == "documentos":
        filas = documentos(a.id)
        for f in relevantes(filas):
            print(f["ronda"], f["clase"], f["tardio"], f["folio"], f["emisor"], f["fecha"], f["url"], f["urls_extra"], sep=" | ")
    elif a.cmd == "ocr":
        ocr_pendientes(a.id)
    else:
        descargar(a.id)


if __name__ == "__main__":
    main()
