#!/usr/bin/env python3
"""Arma pruebas sin fuga del revisor simulado por entidad (la ejecución de revisores, consolidador y juez la hacen
subagentes con los briefs que genera este script).

  python3 prueba_revisor.py eia <id> [--figuras]          # EIA completo -> data/eia/<id>/{arch,pdf,txt,figuras}
  python3 prueba_revisor.py armar <id> <ENTIDAD> [--conjunto mineria]   # -> prueba/<slug>_<ENTIDAD>/
  python3 prueba_revisor.py metricas                      # prueba/*/evaluacion*.json -> prueba/resumen_metricas.md
"""
import argparse
import csv
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import seia  # noqa: E402

TOPE_ARCHIVO = 600 * 2 ** 20  # no bajar archivos de más de 600 MB

# ---------------------------------------------------------------- entidades

ENTIDADES = {
    "SERNAGEOMIN": {
        "nombre": "Servicio Nacional de Geología y Minería (SERNAGEOMIN)",
        "competencias": "geología, geomorfología y riesgos geológicos; estabilidad física y química de rajos, labores "
                        "subterráneas, botaderos, relaves y pilas; hidrogeología e hidroquímica vinculadas a las labores; "
                        "plan de cierre (Ley 20.551); PAS 135, 136, 137; seguridad minera (D.S. 132) con efecto ambiental; "
                        "vibraciones y tronaduras; patrimonio geológico",
        "no": "fauna, flora y suelo (SAG/CONAF); derechos de agua (DGA); arqueología (CMN); salud (SEREMI Salud)",
        "lb": r"geolog|geomorf|riesgo|hidrogeolog|hidrolog|vibraci|calidad.{0,5}agua|sismic",
    },
    "DGA": {
        "nombre": "Dirección General de Aguas (DGA)",
        "competencias": "hidrología e hidrogeología (línea de base, modelos conceptuales y numéricos, balances, niveles y "
                        "descensos), calidad y cantidad de aguas superficiales y subterráneas, derechos de agua y fuentes de "
                        "abastecimiento, cauces y obras hidráulicas, vegas y bofedales en lo hídrico, seguimiento "
                        "hidrogeológico y planes de alerta; PAS 155, 156, 157, 158",
        "no": "fauna y flora (SAG/CONAF), geotecnia de botaderos (SERNAGEOMIN), salud (SEREMI Salud), arqueología (CMN)",
        "lb": r"hidrolog|hidrogeolog|calidad.{0,5}agua|agua|clima|meteorol|vega|bofedal|humedal",
    },
    "SEREMI MMA": {
        "nombre": "Secretaría Regional Ministerial del Medio Ambiente (SEREMI MMA)",
        "competencias": "visión integral del componente ambiental: área de influencia, ecosistemas terrestres y acuáticos, "
                        "flora y fauna en categoría, calidad del aire y emisiones, ruido, medio marino, paisaje, áreas "
                        "protegidas y sitios prioritarios, cambio climático, evaluación de impactos (art. 11), medidas, "
                        "compensación de biodiversidad y seguimiento",
        "no": "requisitos técnicos de PAS de otros servicios (salvo su efecto ambiental), salud de las personas en detalle",
        "lb": r"flora|fauna|vegeta|ecosist|aire|emision|ruido|marin|paisaj|proteg|biodivers|humedal|clima|suelo",
    },
    "SAG": {
        "nombre": "Servicio Agrícola y Ganadero (SAG)",
        "competencias": "fauna silvestre (Ley de Caza, PAS 146), flora y vegetación desde su ámbito, suelo y recursos "
                        "naturales renovables (PAS 160, escarpe, capacidad de uso, compensación), especies exóticas y plagas, "
                        "y lo que de la descripción, el área de influencia, impactos, medidas y seguimiento afecte esos componentes",
        "no": "agua (DGA), arqueología (CMN), salud (SEREMI Salud), geotecnia (SERNAGEOMIN)",
        "lb": r"fauna|flora|vegeta|suelo|ecosist",
    },
}


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")


# ---------------------------------------------------------------- EIA completo

def descargar_a_disco(url, destino):
    req = urllib.request.Request(url, headers={"User-Agent": seia.UA})
    for k in range(6):
        try:
            with urllib.request.urlopen(req, timeout=900) as r:
                largo = int(r.headers.get("Content-Length") or 0)
                if largo > TOPE_ARCHIVO:
                    return f"omitido ({largo // 2 ** 20} MB)"
                tmp = destino.with_suffix(destino.suffix + ".part")
                with open(tmp, "wb") as fh:
                    shutil.copyfileobj(r, fh, 2 ** 20)
            cab = tmp.read_bytes()[:3000]
            if b"eval(function(p,a,c,k,e,d)" in cab:  # desafío anti-bot
                tmp.unlink()
                time.sleep(15 * (k + 1))
                continue
            tmp.rename(destino)
            return "ok"
        except Exception as e:  # noqa: BLE001
            time.sleep(10 * (k + 1))
            err = str(e)
    return f"error {err if 'err' in dir() else ''}"


def enlaces_eia(id_exp):
    filas = list(csv.DictReader(open(ROOT / "data" / "meta" / id_exp / "documentos.csv", encoding="utf8")))
    eia = [r for r in filas if re.match(r"(?i)(estudio|declaraci[oó]n) de impacto ambiental", r["tipo"])]
    if not eia:
        return []
    r = eia[0]
    urls = []
    for u in [r["url"]] + r["urls_extra"].split():
        if not u:
            continue
        for k in range(6):
            d, _, final = seia.http(u)
            if b"eval(function(p,a,c,k,e,d)" not in d[:3000] and len(d) > 3000:
                break
            time.sleep(15)
        for l in re.findall(r"""href=['"]([^'"]+)['"]""", d.decode("latin1", errors="replace")):
            l = urllib.parse.urljoin(final, l)
            if re.search(r"/archivos/.+\.(pdf|zip|rar)$", l, re.I) and l not in urls:
                urls.append(l)
    return urls


def extraer_pdfs(arch, destino):
    destino.mkdir(parents=True, exist_ok=True)
    if arch.suffix.lower() == ".pdf":
        shutil.copy(arch, destino / arch.name)
    elif arch.suffix.lower() == ".zip":
        with zipfile.ZipFile(arch) as zf:  # sin rutas internas: solo el nombre base de cada PDF
            for info in zf.infolist():
                if not info.is_dir() and info.filename.lower().endswith(".pdf") and info.file_size < TOPE_ARCHIVO:
                    (destino / re.sub(r"[^\w.\- ]+", "_", Path(info.filename).name)).write_bytes(zf.read(info))
    elif arch.suffix.lower() == ".rar":
        subprocess.run(["unrar", "e", "-inul", "-o+", str(arch), "*.pdf", str(destino) + "/"], check=False)


def cmd_eia(a):
    base = ROOT / "data" / "eia" / a.id
    for d in ("arch", "pdf", "txt"):
        (base / d).mkdir(parents=True, exist_ok=True)
    urls = enlaces_eia(a.id)
    print(f"{len(urls)} archivos del EIA", flush=True)
    for u in urls:
        nombre = re.sub(r"[^\w.\-]+", "_", urllib.parse.unquote(u.rsplit("/", 1)[-1]))
        destino = base / "arch" / nombre
        estado = "ya estaba" if destino.exists() else descargar_a_disco(u, destino)
        if destino.exists():
            sub = base / "pdf" / (Path(nombre).stem if destino.suffix.lower() != ".pdf" else "")
            extraer_pdfs(destino, sub)
        print(f"  {estado:12s} {nombre}", flush=True)
    pend = []
    for pdf in sorted((base / "pdf").rglob("*.pdf")):
        rel = pdf.relative_to(base / "pdf")
        txt = base / "txt" / (slug(str(rel.with_suffix(""))) + ".txt")
        if not txt.exists():
            subprocess.run(["pdftotext", "-layout", str(pdf), str(txt)], stderr=subprocess.DEVNULL, check=False)
        info = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout
        m = re.search(r"Pages:\s+(\d+)", info)
        pags = int(m.group(1)) if m else 1
        if txt.exists() and len(txt.read_text(errors="replace").strip()) / pags < seia.MIN_CHARS_PAG and pags <= 60:
            pend.append((pdf, txt))
    if pend:
        ocr = base / "ocr"
        ocr.mkdir(exist_ok=True)
        print(f"OCR de {len(pend)} PDF escaneados", flush=True)
        subprocess.run([str(seia.VENV_OCR), str(ROOT / "ocr_api.py"), str(ocr)] + [str(p) for p, _ in pend], check=False)
        for pdf, txt in pend:
            o = ocr / (pdf.stem + ".txt")
            if o.exists():
                shutil.copy(o, txt)
    if a.figuras:
        subprocess.run([str(seia.VENV_OCR), str(ROOT / "figuras.py"), a.id] + (["--filtro", a.filtro] if a.filtro else []), check=False)
    n = len(list((base / "txt").glob("*.txt")))
    print(f"{n} textos en {base / 'txt'}")


# ---------------------------------------------------------------- armar prueba

def meta(id_exp):
    p = ROOT / "data" / "meta" / id_exp / "meta.json"
    return json.loads(p.read_text(encoding="utf8")) if p.exists() else {"proyecto": id_exp}


def oficios_reales(id_exp, entidad, carpeta):
    from tablas import organismo_corto
    real = carpeta / "real"
    real.mkdir(parents=True, exist_ok=True)
    n = 0
    for r in csv.DictReader(open(ROOT / "data" / "meta" / id_exp / "relevantes.csv", encoding="utf8")):
        if r["clase"] != "OBSERVACIONES" or organismo_corto(r["emisor"], "") != entidad:
            continue
        for arch in r["archivos"].split():
            t = ROOT / "data" / "text" / id_exp / (arch + ".txt")
            if t.exists():
                shutil.copy(t, real / f"{slug(entidad)}_r{r['ronda']}_{r['folio']}_oficio.txt")
            o = ROOT / "data" / "obs" / id_exp / (arch + ".jsonl")
            if o.exists() and r["ronda"] == "1":
                with open(real / f"{slug(entidad)}_r1_filas.jsonl", "a", encoding="utf8") as fh:
                    fh.write(o.read_text(encoding="utf8"))
                n += sum(1 for l in o.read_text(encoding="utf8").splitlines() if l.strip())
    return n


def grupos_sugeridos(eia_dir, entidad):
    nombres = sorted(p.name for p in eia_dir.glob("*.txt"))
    def sel(rx):
        return [n for n in nombres if re.search(rx, n, re.I)]
    g = {
        "G1_descripcion_area_influencia": sel(r"cap(itulo)?_?0?1\b|cap_?1_|descrip|modificaci|area_?de_?influ|cap(itulo)?_?0?2\b|compromiso"),
        "G2_linea_base": sel(ENTIDADES[entidad]["lb"]),
        "G3_impactos_art11": sel(r"cap(itulo)?_?0?[45]\b|impacto|art_?11|efectos"),
        "G4_medidas_contingencias_seguimiento": sel(r"medida|contingen|emergenc|seguimiento|cap(itulo)?_?0?[6789]\b"),
        "GPAS": sel(r"\bpas\b|_pas_|pas_?1[1-6]\d|permiso|normativa|cumplimiento"),
        "figuras": sel(r"^fig_"),
    }
    return g


def cmd_armar(a):
    ent = a.entidad
    if ent not in ENTIDADES:
        sys.exit(f"entidad sin ficha: {ent} (agrega su rol en ENTIDADES)")
    m = meta(a.id)
    carpeta = ROOT / "prueba" / f"{slug(m.get('proyecto', a.id))[:40]}_{slug(ent)}"
    for d in ("eia", "perfil", "perfil_pas", "real", "sim"):
        (carpeta / d).mkdir(parents=True, exist_ok=True)
    base = ROOT / "data" / "eia" / a.id
    for t in sorted((base / "txt").glob("*.txt")) + sorted((base / "figuras").glob("fig_*.txt")):
        shutil.copy(t, carpeta / "eia" / t.name)
    shutil.copy(ROOT / "data" / "pas_catalogo.json", carpeta / "pas_catalogo.json")
    # perfiles sin el proyecto (validación sin fuga)
    subprocess.run([sys.executable, "perfiles.py", "--conjunto", a.conjunto, "--excluir", a.id,
                    "--salida", str(carpeta.relative_to(ROOT) / "perfil"), ent], cwd=ROOT, check=False)
    cat = json.loads((ROOT / "data" / "pas_catalogo.json").read_text(encoding="utf8"))["pas"]
    pas_ent = [p["art"] for p in cat if p["organismo"].split(" /")[0].strip() == ent and p["tipo"] == "mixto"]
    if pas_ent:
        subprocess.run([sys.executable, "perfiles.py", "--conjunto", a.conjunto, "--excluir", a.id, "--por", "pas",
                        "--min-obs", "5", "--salida", str(carpeta.relative_to(ROOT) / "perfil_pas")]
                       + [f"PAS {x}" for x in pas_ent], cwd=ROOT, check=False)
    n_real = oficios_reales(a.id, ent, carpeta)
    # verificación sin fuga: el expediente evaluado no aparece en los perfiles
    fuga = [str(p) for d in ("perfil", "perfil_pas") for p in (carpeta / d).glob("*") if a.id in p.read_text(encoding="utf8", errors="replace")]
    grupos = grupos_sugeridos(carpeta / "eia", ent)
    contexto = {"id": a.id, "proyecto": m.get("proyecto", ""), "region": m.get("region", ""),
                "tipologia": m.get("tipologia", ""), "entidad": ent, "ficha": ENTIDADES[ent], "pas_entidad": pas_ent,
                "n_real_r1": n_real, "fuga": fuga, "grupos": grupos}
    (carpeta / "prueba.json").write_text(json.dumps(contexto, ensure_ascii=False, indent=1), encoding="utf8")
    from perfiles import norm_ent
    perfil_json = carpeta / "perfil" / f"{norm_ent(ent)}.json"
    prom_r1 = "?"
    if perfil_json.exists():
        st = json.loads(perfil_json.read_text(encoding="utf8"))["estadisticas"]
        prom_r1 = round(st["por_ronda"].get("1", 0) / max(st["proyectos_con_observaciones"], 1))
    ficha = ENTIDADES[ent]
    sustituir = {"{ENTIDAD}": ent, "{PROYECTO}": m.get("proyecto", a.id), "{REGION}": m.get("region", ""),
                 "{CARPETA}": str(carpeta), "{PAS_ENTIDAD}": ", ".join(f"PAS {x}" for x in pas_ent) or "ninguno",
                 "{ENTIDAD_SLUG}": slug(ent), "{NOMBRE_ENTIDAD}": ficha["nombre"], "{COMPETENCIAS}": ficha["competencias"],
                 "{NO_COMPETENCIAS}": ficha["no"], "{TIPOLOGIA}": m.get("tipologia", ""),
                 "{PERFIL_ARCHIVO}": f"{norm_ent(ent)}.md", "{OBS_R1_PROMEDIO}": str(prom_r1)}
    for plantilla, nombre in (("revisor_pas.md", "brief_revisor_pas.md"), ("revisor_generico.md", "brief_revisor.md"),
                              ("consolidador_generico.md", "brief_consolidador.md"), ("juez.md", "brief_juez.md")):
        t = (ROOT / "prompts" / plantilla).read_text(encoding="utf8")
        for k, v in sustituir.items():
            t = t.replace(k, v)
        (carpeta / nombre).write_text(t, encoding="utf8")
    print(json.dumps({k: v for k, v in contexto.items() if k != "grupos"}, ensure_ascii=False, indent=1))
    print("grupos:", {k: len(v) for k, v in grupos.items()})
    print("carpeta:", carpeta)


# ---------------------------------------------------------------- métricas

def cmd_metricas(_):
    filas = []
    for ev in sorted((ROOT / "prueba").glob("*/evaluacion*.json")):
        d = json.loads(ev.read_text(encoding="utf8"))
        m = d.get("metricas_estandar") or {}
        if not m:
            continue
        filas.append({"prueba": ev.parent.name, "version": ev.stem.replace("evaluacion", "").strip("_") or "v1", **m})
    L = ["# Resumen de métricas del revisor simulado", "",
         "| Prueba | Versión | Obs. reales R1 | Obs. simuladas | Completas | Parciales | No | Cobertura ponderada | Precisión útil |",
         "|---|---|---:|---:|---:|---:|---:|---:|---:|"]
    for f in filas:
        L.append(f"| {f['prueba']} | {f['version']} | {f.get('n_real', '')} | {f.get('n_sim', '')} | {f.get('completas', '')} | "
                 f"{f.get('parciales', '')} | {f.get('no', '')} | {f.get('cobertura_ponderada', '')} | {f.get('precision_util', '')} |")
    if filas:
        cob = [f["cobertura_ponderada"] for f in filas if isinstance(f.get("cobertura_ponderada"), (int, float))]
        pre = [f["precision_util"] for f in filas if isinstance(f.get("precision_util"), (int, float))]
        L += ["", f"Media: cobertura {sum(cob) / len(cob):.1f} %, precisión útil {sum(pre) / len(pre):.1f} % ({len(filas)} pruebas)."]
    (ROOT / "prueba" / "resumen_metricas.md").write_text("\n".join(L), encoding="utf8")
    print("\n".join(L))


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    e = sp.add_parser("eia")
    e.add_argument("id")
    e.add_argument("--figuras", action="store_true")
    e.add_argument("--filtro", default="")
    r = sp.add_parser("armar")
    r.add_argument("id")
    r.add_argument("entidad")
    r.add_argument("--conjunto", default="mineria")
    sp.add_parser("metricas")
    a = ap.parse_args()
    {"eia": cmd_eia, "armar": cmd_armar, "metricas": cmd_metricas}[a.cmd](a)


if __name__ == "__main__":
    import urllib.parse  # noqa: F401  (usado en enlaces_eia y cmd_eia)
    main()
