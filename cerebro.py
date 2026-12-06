#!/usr/bin/env python3
"""Cerebro de conocimiento con gbrain (github.com/garrytan/gbrain) a partir del texto OCR.

Paso posterior al OCR: convierte data/text/<id>/*.txt (pronunciamientos, ICSARA, anexos PAC) y,
con --eia, data/eia/<id>/txt/*.txt en páginas Markdown con frontmatter y enlaces tipados:

  salida/cerebro/proyectos/<id>.md                 un expediente SEIA
  salida/cerebro/organismos/<organismo>.md         OAECA con nombre corto canónico (tablas.py)
  salida/cerebro/documentos/<id>/<archivo>.md      oficio u ICSARA, texto por página
  salida/cerebro/eia/<id>/<archivo>.md             capítulo o anexo del EIA (--eia)

Los enlaces van como líneas de relación de gbrain («- emitido_por [[organismos/conaf]]»), que
gbrain convierte en aristas del grafo sin LLM. Después indexa con `gbrain import` y, si se pide,
corre el ciclo nocturno `gbrain dream` (lint, backlinks, sync, extracción de enlaces y hechos,
consolidación, embed, huérfanos; las fases con LLM solo corren si hay clave configurada).

El cerebro vive en GBRAIN_HOME=salida/gbrain (PGLite, sin servidor), aparte de ~/.gbrain.

Uso:
  python3 cerebro.py 2159410455 [otro_id ...]     solo genera Markdown (todos los ids si no hay)
  python3 cerebro.py 2159410455 --gbrain          + gbrain init (si falta) + gbrain import
  python3 cerebro.py 2159410455 --gbrain --dream  + gbrain dream
  python3 cerebro.py dream [--dry-run]            solo el ciclo dream (cron: 0 3 * * *)
  python3 cerebro.py gbrain search "franja 30 m"  cualquier comando de gbrain sobre este cerebro
"""
import argparse
import csv
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from tablas import organismo_corto  # noqa: E402

DATA = Path(os.environ.get("INFRAHACK_DATA") or ROOT / "data")  # data/text no se versiona: un worktree apunta al principal
CEREBRO = Path(os.environ.get("CEREBRO_DIR") or ROOT / "salida" / "cerebro")
GBRAIN_HOME = Path(os.environ.get("GBRAIN_HOME") or ROOT / "salida" / "gbrain")

# Organismos que tablas.organismo_corto no cubre y aparecen como emisores en los expedientes.
EXTRA = [(r"Evaluaci[oó]n Ambiental", "SEA"), (r"Desarrollo Ind[ií]gena", "CONADI")]
SEREMI_LARGO = re.compile(r"Secretar[ií]a Regional Ministerial", re.I)
SUFIJO_REGION = re.compile(r"\s*,?\s*\b(?:[IVXL]+\s+)?Regi[oó]n\b.*$", re.I)


# ---------------------------------------------------------------- utilidades

def slug(s):
    """Segmento de slug compatible con gbrain: sin acentos, minúsculas, guiones."""
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "sin-nombre"


def organismo(emisor):
    """(nombre corto, sede) del emisor de un oficio. «CONAF, Región de Antofagasta» -> («CONAF», «Región de Antofagasta»)."""
    emisor = SEREMI_LARGO.sub("SEREMI", (emisor or "").strip())
    base, _, sede = emisor.partition(",")
    if not sede and (m := SUFIJO_REGION.search(base)):  # «SEREMI ... Región de Atacama» sin coma
        base, sede = base[: m.start()], m.group(0)
    sede = sede.strip(" ,")
    for patron, corto in EXTRA:
        if re.search(patron, base, re.I):
            return corto, sede
    corto = (organismo_corto(base, "") or "").strip() or "Sin emisor"
    if corto != base.strip() and not sede:  # «Ilustre Municipalidad de Copiapó» -> («Municipalidad», ese nombre)
        sede = base.strip()
    return corto, sede


def fecha_iso(f):
    for fmt in ("%d/%m/%Y %H:%M:%S", "%d/%m/%Y"):
        try:
            return datetime.strptime((f or "").strip(), fmt).date().isoformat()
        except ValueError:
            pass
    return ""


def frontmatter(campos):
    """YAML mínimo: cada valor como escalar JSON (también es YAML válido)."""
    lineas = ["---"]
    for k, v in campos.items():
        if v in (None, "", []):
            continue
        lineas.append(f"{k}: {json.dumps(v, ensure_ascii=False)}")
    lineas.append("---")
    return "\n".join(lineas)


def limpiar(texto):
    """Quita espacios de pdftotext -layout y neutraliza [[...]] del OCR (no son enlaces del cerebro)."""
    texto = texto.replace("[[", "[ [").replace("]]", "] ]")
    texto = "\n".join(l.rstrip() for l in texto.splitlines())
    return re.sub(r"\n{3,}", "\n\n", texto).strip()


def paginas_md(texto):
    """Texto OCR con páginas separadas por \\f -> Markdown con «## Página N» para citar por página."""
    pags = texto.split("\f")
    while pags and not pags[-1].strip():
        pags.pop()
    partes = []
    for i, p in enumerate(pags, 1):
        p = limpiar(p)
        partes.append(f"## Página {i}\n\n{p}" if p else f"## Página {i}\n\n_(en blanco)_")
    return "\n\n".join(partes), len(pags)


def escribir(path, contenido):
    """Escribe solo si cambió (gbrain import y sync reindexan por contenido; evita tocar mtime)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    contenido = contenido.rstrip() + "\n"
    if path.exists() and path.read_text(encoding="utf8") == contenido:
        return False
    path.write_text(contenido, encoding="utf8")
    return True


def meta(id_exp):
    p = DATA / "meta" / str(id_exp) / "meta.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf8"))
    p = DATA / "proyectos.csv"
    if p.exists():
        with open(p, encoding="utf8") as fh:
            for r in csv.DictReader(fh):
                if r["id_expediente"] == str(id_exp):
                    return r
    return {"id_expediente": str(id_exp)}


def relevantes(id_exp):
    p = DATA / "meta" / str(id_exp) / "relevantes.csv"
    if not p.exists():
        return []
    with open(p, encoding="utf8") as fh:
        return list(csv.DictReader(fh))


def con_ocr(id_exp):
    """Archivos que pasaron por OCR (data/text/<id>/ocr.log: «nombre<TAB>modelo»)."""
    log = DATA / "text" / str(id_exp) / "ocr.log"
    if not log.exists():
        return {}
    out = {}
    for linea in log.read_text(encoding="utf8").splitlines():
        nombre, _, modelo = linea.partition("\t")
        if nombre.strip():
            out[nombre.strip()] = modelo.strip()
    return out


def ids_locales():
    return sorted(p.parent.name for p in (DATA / "meta").glob("*/relevantes.csv"))


# ---------------------------------------------------------------- páginas

def titulo_documento(fila, archivo, principal):
    titulo = f"{fila.get('tipo') or fila.get('clase')} {fila.get('folio', '')} — {fila.get('emisor', '')}".strip()
    if archivo != principal:
        titulo += f" ({archivo.removeprefix(principal).strip('_')})"
    return titulo


def pagina_documento(id_exp, fila, archivo, principal, ocr):
    txt = DATA / "text" / str(id_exp) / (archivo + ".txt")
    if not txt.exists():
        return None
    cuerpo, n = paginas_md(txt.read_text(encoding="utf8", errors="replace"))
    corto, sede = organismo(fila.get("emisor", ""))
    titulo = titulo_documento(fila, archivo, principal)
    fm = frontmatter({
        "type": "documento", "title": titulo, "expediente": str(id_exp), "clase": fila.get("clase"),
        "ronda": int(fila["ronda"]) if (fila.get("ronda") or "").isdigit() else fila.get("ronda"),
        "fecha": fecha_iso(fila.get("fecha")), "folio": fila.get("folio"), "numero": fila.get("numero"),
        "tipo_documento": fila.get("tipo"), "emisor": fila.get("emisor"), "organismo": corto, "sede": sede,
        "tardio": fila.get("tardio") or None, "url": fila.get("url"), "archivo": archivo + ".txt",
        "ocr": ocr.get(archivo), "paginas": n,
    })
    rel = [f"- pertenece_a [[proyectos/{id_exp}]]", f"- emitido_por [[organismos/{slug(corto)}]]"]
    if archivo != principal:
        rel.append(f"- anexo_de [[documentos/{id_exp}/{slug(principal)}]]")
    return f"{fm}\n\n# {titulo}\n\n{chr(10).join(rel)}\n\n{cuerpo}"


def titulo_archivo(stem):
    """«00_Cap_3_Li_769_nea_de_Base» -> «00 Cap 3 Línea de Base»: la descarga dejó los acentos combinantes
    (U+0300-U+036F) como _<decimal>_ en el nombre."""
    stem = re.sub(r"_(7[6-9]\d|8[0-7]\d)_", lambda m: chr(int(m.group(1))), stem)
    return unicodedata.normalize("NFC", re.sub(r"_+", " ", stem)).strip()


def pagina_eia(id_exp, txt):
    cuerpo, n = paginas_md(txt.read_text(encoding="utf8", errors="replace"))
    titulo = titulo_archivo(txt.stem)
    fm = frontmatter({"type": "eia", "title": titulo, "expediente": str(id_exp),
                      "archivo": f"data/eia/{id_exp}/txt/{txt.name}", "paginas": n})
    return f"{fm}\n\n# {titulo}\n\n- capitulo_de [[proyectos/{id_exp}]]\n\n{cuerpo}"


def pagina_proyecto(id_exp, m, orgs, docs, eia):
    fm = frontmatter({"type": "proyecto", "title": m.get("proyecto") or str(id_exp), "expediente": str(id_exp),
                      **{k: m.get(k) for k in ("tipo_presentacion", "sector", "tipologia", "region", "comuna",
                                               "titular", "inversion_musd", "estado", "conjuntos")},
                      "fecha_presentacion": fecha_iso(m.get("fecha_presentacion")),
                      "fecha_calificacion": fecha_iso(m.get("fecha_calificacion")),
                      "url": f"https://seia.sea.gob.cl/expediente/expedientesEvaluacion.php?id_expediente={id_exp}"})
    lineas = [fm, "", f"# {m.get('proyecto') or id_exp}", "",
              f"Expediente SEIA {id_exp}. {m.get('tipo_presentacion', '')} de {m.get('titular', '')}, "
              f"{m.get('region', '')} ({m.get('comuna', '')}).", "", "## Organismos que se pronunciaron", ""]
    lineas += [f"- evaluado_por [[organismos/{slug(o)}]]" for o in sorted(set(orgs))] or ["_(sin pronunciamientos descargados)_"]
    lineas += ["", "## Documentos", ""]
    lineas += [f"- [[documentos/{id_exp}/{s}]] — {t}" for s, t in sorted(docs)] or ["_(no generados: cerebro.py {id_exp})_"]
    if eia:
        lineas += ["", "## Estudio de Impacto Ambiental", ""] + [f"- [[eia/{id_exp}/{s}]]" for s in sorted(eia)]
    return "\n".join(lineas)


def pagina_organismo(corto, apariciones):
    """apariciones: lista de (id_exp, sede, clase)."""
    sedes = sorted({s for _, s, _ in apariciones if s})
    fm = frontmatter({"type": "organismo", "title": corto, "sedes": sedes})
    lineas = [fm, "", f"# {corto}", "", "Órgano de la administración del Estado con competencia ambiental "
              "(OAECA) que se pronuncia en el SEIA.", "", "## Expedientes", ""]
    por_exp = {}
    for id_exp, _, clase in apariciones:
        por_exp.setdefault(id_exp, []).append(clase)
    # La línea de relación termina en el enlace: si sigue texto, gbrain la lee como oración y no tipa la arista.
    lineas += [f"- se_pronuncio_en [[proyectos/{id_exp}]]" for id_exp in sorted(por_exp)]
    lineas += ["", "## Documentos por expediente", "", "| Expediente | Documentos |", "|---|---|"]
    for id_exp in sorted(por_exp):
        clases = ", ".join(f"{c} ×{por_exp[id_exp].count(c)}" for c in sorted(set(por_exp[id_exp])))
        lineas.append(f"| {id_exp} | {clases} |")
    return "\n".join(lineas)


# ---------------------------------------------------------------- generación

def generar(ids, con_eia=False):
    """Escribe los documentos (y el EIA con con_eia) de los ids pedidos. Las fichas de proyecto y de organismo se
    rehacen con todos los ids locales, para que ningún enlace del grafo apunte a una página inexistente."""
    cambios = 0
    for id_exp in ids:
        ocr, n_docs, n_eia = con_ocr(id_exp), 0, 0
        for fila in relevantes(id_exp):
            archivos = (fila.get("archivos") or "").split()
            for archivo in archivos:
                md = pagina_documento(id_exp, fila, archivo, archivos[0], ocr)
                if md is not None:
                    cambios += escribir(CEREBRO / "documentos" / str(id_exp) / f"{slug(archivo)}.md", md)
                    n_docs += 1
        if con_eia:
            for txt in sorted((DATA / "eia" / str(id_exp) / "txt").glob("*.txt")):
                cambios += escribir(CEREBRO / "eia" / str(id_exp) / f"{slug(titulo_archivo(txt.stem))}.md", pagina_eia(id_exp, txt))
                n_eia += 1
        print(f"cerebro {id_exp}: {n_docs} documentos, {n_eia} archivos del EIA", flush=True)
    apariciones = {}
    locales = ids_locales()
    for id_exp in locales:
        docs, orgs = [], []
        for fila in relevantes(id_exp):
            archivos = (fila.get("archivos") or "").split()
            if not archivos:
                continue
            corto, sede = organismo(fila.get("emisor", ""))
            apariciones.setdefault(corto, []).append((id_exp, sede, fila.get("clase", "")))
            orgs.append(corto)
            docs += [(slug(a), titulo_documento(fila, a, archivos[0])) for a in archivos
                     if (CEREBRO / "documentos" / id_exp / f"{slug(a)}.md").exists()]
        eia = sorted(p.stem for p in (CEREBRO / "eia" / id_exp).glob("*.md"))
        cambios += escribir(CEREBRO / "proyectos" / f"{id_exp}.md", pagina_proyecto(id_exp, meta(id_exp), orgs, docs, eia))
    for corto, ap in apariciones.items():
        cambios += escribir(CEREBRO / "organismos" / f"{slug(corto)}.md", pagina_organismo(corto, ap))
    print(f"cerebro: {cambios} páginas nuevas o cambiadas en {CEREBRO} "
          f"({len(locales)} proyectos, {len(apariciones)} organismos)", flush=True)
    return cambios


# ---------------------------------------------------------------- gbrain

def entorno():
    env = dict(os.environ, GBRAIN_HOME=str(GBRAIN_HOME.resolve()))
    return env


def gbrain(*args, check=True, capturar=False):
    exe = shutil.which("gbrain")
    if not exe:
        raise FileNotFoundError("gbrain")
    return subprocess.run([exe, *map(str, args)], env=entorno(), check=check, text=True,
                          capture_output=capturar)


def disponible():
    if shutil.which("gbrain"):
        return True
    print("gbrain no está instalado: se generó el Markdown, pero no se indexó.\n"
          "  Instalar: sudo pacman -S bun && bun install -g github:garrytan/gbrain#stable\n"
          f"  Luego:    python3 cerebro.py --gbrain   (cerebro en {GBRAIN_HOME}/.gbrain)", file=sys.stderr)
    return False


def iniciar():
    """gbrain init local (PGLite, sin embeddings) en GBRAIN_HOME, una sola vez; activa las líneas de relación."""
    GBRAIN_HOME.mkdir(parents=True, exist_ok=True)
    if (GBRAIN_HOME / ".gbrain" / "config.json").exists():
        return
    args = ["init", "--pglite", "--non-interactive"]
    if not os.environ.get("CEREBRO_EMBED"):
        args.append("--no-embedding")
    gbrain(*args)
    # «- emitido_por [[organismos/x]]» como arista tipada; los verbos son propios de este cerebro.
    gbrain("config", "set", "line_grammar.enabled", "true")
    gbrain("config", "set", "line_grammar.allow_undeclared_types", "true")


def importar():
    args = ["import", CEREBRO.resolve()]
    if not os.environ.get("CEREBRO_EMBED"):
        args.append("--no-embed")
    gbrain(*args)


def dream(dry_run=False):
    """Un ciclo de mantención de gbrain sobre el cerebro; deja el informe JSON en GBRAIN_HOME/dream/."""
    args = ["dream", "--dir", CEREBRO.resolve(), "--json"]
    if dry_run:
        args.append("--dry-run")
    r = gbrain(*args, check=False, capturar=True)
    destino = GBRAIN_HOME / "dream" / f"{datetime.now():%Y%m%d-%H%M%S}{'-dry' if dry_run else ''}.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(r.stdout, encoding="utf8")
    try:
        informe = json.loads(r.stdout)
        for f in informe.get("phases", []):
            print(f"  dream {f.get('phase'):<28} {f.get('status'):<8} {f.get('summary') or ''}"[:160])
    except (json.JSONDecodeError, AttributeError):
        print(r.stdout[-2000:])
    if r.stderr.strip():
        print(r.stderr[-2000:], file=sys.stderr)
    print(f"dream: código {r.returncode}, informe en {destino}")
    # 3 = el ciclo se detuvo por presupuesto y conviene repetirlo; no es un error del pipeline.
    if r.returncode not in (0, 3):
        raise subprocess.CalledProcessError(r.returncode, r.args)
    return r.returncode


# ---------------------------------------------------------------- CLI

def main(argv):
    if argv and argv[0] == "gbrain":
        if not disponible():
            return 1
        return gbrain(*argv[1:], check=False).returncode
    if argv and argv[0] == "dream":
        if not disponible():
            return 0  # el pipeline sigue sin gbrain; disponible() ya avisó cómo instalarlo
        iniciar()
        dream(dry_run="--dry-run" in argv[1:])
        return 0
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="*", help="expedientes (por defecto, todos los que tienen data/meta/<id>)")
    ap.add_argument("--eia", action="store_true", help="incluir data/eia/<id>/txt (capítulos y anexos del EIA)")
    ap.add_argument("--gbrain", action="store_true", help="indexar con gbrain import")
    ap.add_argument("--dream", action="store_true", help="correr gbrain dream después de importar")
    a = ap.parse_args(argv)
    generar(a.ids or ids_locales(), con_eia=a.eia)
    if (a.gbrain or a.dream) and disponible():
        iniciar()
        importar()
        if a.dream:
            dream()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
