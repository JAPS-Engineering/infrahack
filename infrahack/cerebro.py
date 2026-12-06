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

Por defecto el cerebro es solo de conexiones: grafo tipado y búsqueda por palabras, sin GPU ni LLM. Opcional:
  chat (fases LLM de dream, think, expansión de consultas): CEREBRO_CHAT=inkling usa inkling con la clave de .env
    (gbrain lo ve como `litellm:<INKLING_MODEL>`); CEREBRO_CHAT=local, Qwen3.5-9B en la GPU vía llama-server.
  embeddings (búsqueda semántica; inkling no los ofrece): CEREBRO_LOCAL=1 la primera vez, luego se detecta solo.
    Qwen3-Embedding-0.6B con llama-server en modo router (http://127.0.0.1:8090); CEREBRO_EMBED_CPU=1 lo corre en
    CPU y deja la GPU libre. Si el servidor no está arriba, cerebro.py lo levanta y lo apaga al terminar;
    `python3 -m infrahack.cerebro servidor` lo deja corriendo para consultar seguido.

Uso:
  python3 -m infrahack.cerebro 2159410455 [otro_id ...]     solo genera Markdown (todos los ids si no hay)
  python3 -m infrahack.cerebro 2159410455 --gbrain          + gbrain init (si falta) + gbrain import
  python3 -m infrahack.cerebro 2159410455 --gbrain --dream  + gbrain dream
  python3 -m infrahack.cerebro dream [--dry-run]            solo el ciclo dream (cron: 0 3 * * *)
  python3 -m infrahack.cerebro gbrain search "franja 30 m"  cualquier comando de gbrain sobre este cerebro
  python3 -m infrahack.cerebro servidor                     llama-server con los modelos locales, en primer plano
  python3 -m infrahack.cerebro grafo [--puerto 8765]        visor del grafo en vivo en http://127.0.0.1:8765/grafo/
"""
import argparse
import contextlib
import csv
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

from infrahack.expedientes import carpeta_eia
from infrahack.extraer_api import cargar_env
from infrahack.tablas import ORGANISMOS

ROOT = Path(__file__).resolve().parents[1]

cargar_env()  # .env (no versionado): OPENAI_BASE_URL / OPENAI_API_KEY / INKLING_MODEL de inkling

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
    corto, sede, _ = organismo_con_regla(emisor)
    return corto, sede


def organismo_con_regla(emisor):
    """(nombre corto, sede, regla): la regla explica por qué el emisor quedó en ese organismo (se muestra en el grafo).
    Mismo orden que tablas.organismo_corto, para usar los nombres cortos de los perfiles."""
    original = (emisor or "").strip()
    emisor = SEREMI_LARGO.sub("SEREMI", original)
    base, _, sede = emisor.partition(",")
    if not sede and (m := SUFIJO_REGION.search(base)):  # «SEREMI ... Región de Atacama» sin coma
        base, sede = base[: m.start()], m.group(0)
    sede = sede.strip(" ,")
    previa = "«Secretaría Regional Ministerial» se abrevia SEREMI; " if emisor != original else ""
    for patron, corto in EXTRA:
        if re.search(patron, base, re.I):
            return corto, sede, f"{previa}el patrón «{patron}» de cerebro.py lo lleva a {corto}"
    for patron, corto in ORGANISMOS:
        if re.search(patron, base, re.I):
            if not sede:  # «Ilustre Municipalidad de Copiapó» -> («Municipalidad», ese nombre)
                sede = base.strip()
            return corto, sede, f"{previa}el patrón «{patron}» de tablas.py lo lleva a {corto}"
    if not base.strip():
        return "Sin emisor", sede, "el SEIA no registra emisor para este documento"
    return base.strip(), sede, f"{previa}ninguna regla lo agrupa: se usa el nombre del emisor sin la región"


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


def fecha_expediente(id_exp):
    """Fecha de presentación; si el expediente no tiene metadatos (p. ej. Alcaparrosa), la de su primer documento."""
    f = fecha_iso(meta(id_exp).get("fecha_presentacion"))
    return f or min((d for d in (fecha_iso(r.get("fecha")) for r in relevantes(id_exp)) if d), default=None)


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


def por_que_seccion(razones):
    """Sección «Por qué se conecta»: una línea por relación, `- verbo destino: motivo`, sin [[ ]] para no crear aristas."""
    return "## Por qué se conecta\n\n" + "\n".join(f"- {verbo} {destino}: {motivo}" for verbo, destino, motivo in razones)


def folios(filas, n=4):
    fs = [f.get("folio") for f in filas if f.get("folio")]
    return ", ".join(fs[:n]) + (f" y {len(fs) - n} más" if len(fs) > n else "")


def resumen_clases(filas):
    clases = [f.get("clase") or "?" for f in filas]
    return ", ".join(f"{c} ×{clases.count(c)}" for c in sorted(set(clases)))


# ---------------------------------------------------------------- relaciones entre documentos del expediente

MESES = {m: i for i, m in enumerate(("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
                                     "septiembre", "octubre", "noviembre", "diciembre"), 1)}
REF_OFICIO = re.compile(r"(?:ORD(?:INARIO)?\.?|OFICIO|OF\.)\s*(?:N[°ºo]\.?|N[uú]m(?:ero)?\.?)\s*([0-9][0-9A-Z./\-]*)", re.I)
FECHA_CERCA = re.compile(r"(\d{1,2})[./\-](\d{1,2})[./\-](\d{2,4})|(\d{1,2})\s+de\s+([a-záéíóú]+)\s+(?:del?\s+)?(\d{4})", re.I)


def norm_numero(n):
    """«N° 0123» y «123» son el mismo oficio; «37-EA/2023» se compara tal cual sin ceros a la izquierda."""
    m = re.search(r"([0-9][0-9A-Za-z./\-]*)\s*$", n or "")
    return re.sub(r"[^0-9A-Z/\-]", "", m.group(1).upper().rstrip("./-")).lstrip("0") if m else ""


def fecha_en(texto):
    """Primera fecha de un fragmento («22.08.2018», «22 de agosto de 2018») en ISO, o ''."""
    m = FECHA_CERCA.search(texto)
    if not m:
        return ""
    try:
        if m.group(1):
            d, mes, a = int(m.group(1)), int(m.group(2)), int(m.group(3))
            a += 2000 if a < 100 else 0
        else:
            d, mes, a = int(m.group(4)), MESES.get(m.group(5).lower(), 0), int(m.group(6))
        return datetime(a, mes, d).date().isoformat()
    except ValueError:
        return ""


@functools.lru_cache(maxsize=64)
def patron_organismo(corto):
    """Regex que reconoce al organismo en un texto: su nombre corto y los patrones que lo normalizan."""
    patrones = [re.escape(corto)] + [p for p, c in [*EXTRA, *ORGANISMOS] if c == corto]
    return re.compile("|".join(f"(?:{p})" for p in patrones), re.I)


def dias(a, b):
    """Días de a hasta b (fechas ISO)."""
    return (datetime.fromisoformat(b) - datetime.fromisoformat(a)).days


def fragmento(texto, ini, fin, margen=70):
    return re.sub(r"\s+", " ", texto[max(0, ini - margen):fin + margen]).replace("[[", "[ [").replace("]]", "] ]").strip()


def relaciones_entre_documentos(id_exp, filas=None):
    """{archivo principal: [(verbo, destino, motivo)]} entre documentos del mismo expediente, sin LLM:
    - cita: el texto menciona «Ord. N° X» de otro documento del expediente, anterior a él, y lo confirma la fecha
      citada (±10 días: el SEIA publica días después de la firma; confianza alta), otro organismo nombrado junto a
      la cita (media) o que sea un oficio anterior del mismo organismo (baja). Descarta el número del propio encabezado;
    - consolidado_en: oficio con observaciones (no tardío) o anexo PAC -> ICSARA de su ronda;
    - sigue_a: pronunciamiento del mismo organismo y sede en la ronda siguiente -> el de la ronda anterior."""
    filas = [f for f in (filas if filas is not None else relevantes(id_exp)) if (f.get("archivos") or "").split()]
    docs = []
    for f in filas:
        corto, sede, _ = organismo_con_regla(f.get("emisor", ""))
        principal = f["archivos"].split()[0]
        ronda = int(f["ronda"]) if str(f.get("ronda") or "").isdigit() else 0
        docs.append({"fila": f, "archivo": principal, "slug": f"documentos/{id_exp}/{slug(principal)}", "corto": corto,
                     "sede": sede, "ronda": ronda, "fecha": fecha_iso(f.get("fecha")), "num": norm_numero(f.get("numero"))})
    out = {d["archivo"]: [] for d in docs}
    icsara = {d["ronda"]: d for d in docs if d["fila"].get("clase") == "ICSARA"}

    for d in docs:
        clase = d["fila"].get("clase")
        r = d["ronda"]
        if clase == "OBSERVACIONES" and r in icsara and not d["fila"].get("tardio"):
            i = icsara[r]
            out[d["archivo"]].append(("consolidado_en", i["slug"],
                f"oficio con observaciones de la ronda {r} ({d['fecha']}), anterior al ICSARA de esa ronda ({i['fecha']}): "
                "el SEA consolida en el ICSARA las observaciones de los organismos"))
        elif clase == "PAC" and r in icsara:
            i = icsara[r]
            out[d["archivo"]].append(("consolidado_en", i["slug"],
                f"anexo de participación ciudadana asignado al ICSARA de la ronda {r} ({i['fecha']}), el último emitido antes de él"))
        if clase in ("OBSERVACIONES", "CONFORME") and r > 1:
            previos = [x for x in docs if x["corto"] == d["corto"] and x["sede"] == d["sede"] and x is not d
                       and x["fila"].get("clase") in ("OBSERVACIONES", "CONFORME") and 0 < x["ronda"] < r]
            if previos:
                ronda_prev = max(x["ronda"] for x in previos)
                for x in previos:
                    if x["ronda"] == ronda_prev:
                        out[d["archivo"]].append(("sigue_a", x["slug"],
                            f"mismo organismo ({d['corto']}{', ' + d['sede'] if d['sede'] else ''}): su pronunciamiento de la "
                            f"ronda {r} ({d['fecha']}, {d['fila'].get('clase')}) sigue al de la ronda {ronda_prev} "
                            f"({x['fecha']}, {x['fila'].get('clase')}), tras la Adenda del titular"))

    por_num = {}
    for d in docs:
        if len(d["num"]) >= 2:
            por_num.setdefault(d["num"], []).append(d)
    for d in docs:
        txt = DATA / "text" / str(id_exp) / (d["archivo"] + ".txt")
        if not txt.exists():
            continue
        texto = txt.read_text(encoding="utf8", errors="replace")
        citas = {}
        for m in REF_OFICIO.finditer(texto):
            num = norm_numero(m.group(1))
            if num == d["num"]:
                continue  # el número del propio oficio (encabezado «ORD. N° ...»)
            for c in por_num.get(num, []):
                if c is d or (c["fecha"] and d["fecha"] and dias(c["fecha"], d["fecha"]) < -3):
                    continue  # no se cita un oficio posterior (3 días de holgura por la fecha de publicación)
                cerca = texto[max(0, m.start() - 250):m.end() + 250]
                por, confianza = [], None
                citada = fecha_en(texto[m.end():m.end() + 60])
                if c["fecha"] and citada and abs(dias(citada, c["fecha"])) <= 10:
                    confianza = "alta"
                    por.append(f"la fecha citada ({citada}) coincide con la del oficio ({c['fecha']})"
                               if citada == c["fecha"] else
                               f"la fecha citada ({citada}) está a {abs(dias(citada, c['fecha']))} días de su "
                               f"publicación en el SEIA ({c['fecha']})")
                otro = c["corto"] != d["corto"]
                if otro and patron_organismo(c["corto"]).search(cerca):
                    confianza = confianza or "media"
                    por.append(f"nombra a {c['corto']} junto a la cita")
                if not otro and c["corto"] != "Sin emisor":
                    confianza = confianza or "baja"
                    por.append("es un oficio anterior del mismo organismo")
                if not confianza:
                    continue  # número repetido sin otra señal: probablemente otro oficio
                pagina = texto.count("\f", 0, m.start()) + 1
                motivo = (f"cita «…{fragmento(texto, m.start(), m.end())}…» (pág. {pagina}); corresponde al Ord. N° "
                          f"{c['fila'].get('numero')} de {c['fila'].get('emisor')} ({c['fecha']}): {'; '.join(por)}; "
                          f"confianza {confianza}")
                previo = citas.get(c["slug"])
                orden = {"alta": 0, "media": 1, "baja": 2}
                if previo is None or orden[confianza] < orden[previo[2]]:
                    citas[c["slug"]] = [motivo, (previo[1] if previo else 0) + 1, confianza]
                else:
                    previo[1] += 1
        for destino, (motivo, n, _) in citas.items():
            out[d["archivo"]].append(("cita", destino, motivo + (f"; {n} menciones en total" if n > 1 else "")))
    return out


def pagina_documento(id_exp, fila, archivo, principal, ocr, entre_docs=()):
    txt = DATA / "text" / str(id_exp) / (archivo + ".txt")
    if not txt.exists():
        return None
    cuerpo, n = paginas_md(txt.read_text(encoding="utf8", errors="replace"))
    corto, sede, regla = organismo_con_regla(fila.get("emisor", ""))
    titulo = titulo_documento(fila, archivo, principal)
    fm = frontmatter({
        "type": "documento", "title": titulo,
        "date": fecha_iso(fila.get("fecha")) or fecha_expediente(id_exp),
        "expediente": str(id_exp), "clase": fila.get("clase"),
        "ronda": int(fila["ronda"]) if (fila.get("ronda") or "").isdigit() else fila.get("ronda"),
        "fecha": fecha_iso(fila.get("fecha")), "folio": fila.get("folio"), "numero": fila.get("numero"),
        "tipo_documento": fila.get("tipo"), "emisor": fila.get("emisor"), "organismo": corto, "sede": sede,
        "tardio": fila.get("tardio") or None, "url": fila.get("url"), "archivo": archivo + ".txt",
        "ocr": ocr.get(archivo), "paginas": n,
    })
    rel = [f"- pertenece_a [[proyectos/{id_exp}]]", f"- emitido_por [[organismos/{slug(corto)}]]"]
    detalle = ", ".join(x for x in (fila.get("tipo"), f"folio {fila['folio']}" if fila.get("folio") else "",
                                     f"ronda {fila['ronda']}" if fila.get("ronda") else "", fecha_iso(fila.get("fecha"))) if x)
    razones = [("pertenece_a", f"proyectos/{id_exp}", f"el SEIA lista este documento en el expediente {id_exp} ({detalle})"),
               ("emitido_por", f"organismos/{slug(corto)}",
                f"el SEIA registra como emisor «{fila.get('emisor') or '(vacío)'}»; {regla}")]
    for verbo, destino, motivo in entre_docs:  # solo el archivo principal: los anexos ya cuelgan de él
        rel.append(f"- {verbo} [[{destino}]]")
        razones.append((verbo, destino, motivo))
    if archivo != principal:
        rel.append(f"- anexo_de [[documentos/{id_exp}/{slug(principal)}]]")
        como = ("es un PDF enlazado dentro del documento principal (página de firma electrónica del SEIA)"
                if "_anexo" in archivo.removeprefix(principal) else "es una URL adicional del mismo registro del SEIA")
        razones.append(("anexo_de", f"documentos/{id_exp}/{slug(principal)}", f"{como}; se descargó como {archivo}"))
    return f"{fm}\n\n# {titulo}\n\n{chr(10).join(rel)}\n\n{por_que_seccion(razones)}\n\n{cuerpo}"


def titulo_archivo(stem):
    """«00_Cap_3_Li_769_nea_de_Base» -> «00 Cap 3 Línea de Base»: la descarga dejó los acentos combinantes
    (U+0300-U+036F) como _<decimal>_ en el nombre."""
    stem = re.sub(r"_(7[6-9]\d|8[0-7]\d)_", lambda m: chr(int(m.group(1))), stem)
    return unicodedata.normalize("NFC", re.sub(r"_+", " ", stem)).strip()


def pagina_eia(id_exp, txt):
    cuerpo, n = paginas_md(txt.read_text(encoding="utf8", errors="replace"))
    titulo = titulo_archivo(txt.stem)
    archivo = (Path("data") / txt.relative_to(DATA)).as_posix()
    fm = frontmatter({"type": "eia", "title": titulo, "date": fecha_expediente(id_exp),
                      "expediente": str(id_exp),
                      "archivo": archivo, "paginas": n})
    razon = por_que_seccion([("capitulo_de", f"proyectos/{id_exp}",
                              f"archivo del Estudio de Impacto Ambiental del expediente {id_exp}, descargado del SEIA "
                              f"({archivo})")])
    return f"{fm}\n\n# {titulo}\n\n- capitulo_de [[proyectos/{id_exp}]]\n\n{razon}\n\n{cuerpo}"


def pagina_proyecto(id_exp, m, orgs, docs, eia):
    """orgs: {organismo: [filas de relevantes.csv]}: los pronunciamientos que sustentan cada evaluado_por."""
    fm = frontmatter({"type": "proyecto", "title": m.get("proyecto") or str(id_exp),
                      "date": fecha_expediente(id_exp), "expediente": str(id_exp),
                      **{k: m.get(k) for k in ("tipo_presentacion", "sector", "tipologia", "region", "comuna",
                                               "titular", "inversion_musd", "estado", "conjuntos")},
                      "fecha_presentacion": fecha_iso(m.get("fecha_presentacion")),
                      "fecha_calificacion": fecha_iso(m.get("fecha_calificacion")),
                      "url": f"https://seia.sea.gob.cl/expediente/expedientesEvaluacion.php?id_expediente={id_exp}"})
    resumen = " ".join(x for x in (
        f"Expediente SEIA {id_exp}.",
        f"{m.get('tipo_presentacion') or 'Presentación'} de {m['titular']}." if m.get("titular") else "",
        f"{m['region']} ({m.get('comuna') or 's/comuna'})." if m.get("region") else "") if x)
    lineas = [fm, "", f"# {m.get('proyecto') or id_exp}", "", resumen, "", "## Organismos que se pronunciaron", ""]
    lineas += [f"- evaluado_por [[organismos/{slug(o)}]]" for o in sorted(orgs)] or ["_(sin pronunciamientos descargados)_"]
    if orgs:
        lineas += ["", por_que_seccion([
            ("evaluado_por", f"organismos/{slug(o)}",
             f"{len(fs)} documento(s) de {o} en este expediente ({resumen_clases(fs)}); folios {folios(fs)}")
            for o, fs in sorted(orgs.items())])]
    lineas += ["", "## Documentos", ""]
    lineas += [f"- [[documentos/{id_exp}/{s}]] — {t}" for s, t in sorted(docs)] or [
        f"_(no generados: python -m infrahack.cerebro {id_exp})_"]
    if eia:
        lineas += ["", "## Estudio de Impacto Ambiental", ""] + [f"- [[eia/{id_exp}/{s}]]" for s in sorted(eia)]
    return "\n".join(lineas)


def pagina_organismo(corto, apariciones, filas=None):
    """apariciones: lista de (id_exp, sede, clase, fecha ISO). date = su primer pronunciamiento con fecha.
    filas: {id_exp: [filas]} para explicar cada se_pronuncio_en."""
    sedes = sorted({s for _, s, _, _ in apariciones if s})
    fechas = sorted(f for _, _, _, f in apariciones if f)
    fm = frontmatter({"type": "organismo", "title": corto, "date": fechas[0] if fechas else None, "sedes": sedes})
    lineas = [fm, "", f"# {corto}", "", "Órgano de la administración del Estado con competencia ambiental "
              "(OAECA) que se pronuncia en el SEIA.", "", "## Expedientes", ""]
    por_exp = {}
    for id_exp, _, clase, _ in apariciones:
        por_exp.setdefault(id_exp, []).append(clase)
    # La línea de relación termina en el enlace: si sigue texto, gbrain la lee como oración y no tipa la arista.
    lineas += [f"- se_pronuncio_en [[proyectos/{id_exp}]]" for id_exp in sorted(por_exp)]
    if filas:
        lineas += ["", por_que_seccion([
            ("se_pronuncio_en", f"proyectos/{id_exp}",
             f"{len(filas[id_exp])} documento(s) emitidos en el expediente {id_exp} ({resumen_clases(filas[id_exp])}); "
             f"folios {folios(filas[id_exp])}") for id_exp in sorted(filas)])]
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
        filas = relevantes(id_exp)
        entre = relaciones_entre_documentos(id_exp, filas)
        for fila in filas:
            archivos = (fila.get("archivos") or "").split()
            for archivo in archivos:
                md = pagina_documento(id_exp, fila, archivo, archivos[0], ocr,
                                      entre.get(archivo, ()) if archivo == archivos[0] else ())
                if md is not None:
                    cambios += escribir(CEREBRO / "documentos" / str(id_exp) / f"{slug(archivo)}.md", md)
                    n_docs += 1
        carpeta = carpeta_eia(DATA, str(id_exp)) if con_eia else None
        if carpeta:
            for txt in sorted(carpeta.glob("*.txt")):
                cambios += escribir(CEREBRO / "eia" / str(id_exp) / f"{slug(titulo_archivo(txt.stem))}.md", pagina_eia(id_exp, txt))
                n_eia += 1
        conteo = {}
        for rels in entre.values():
            for verbo, _, _ in rels:
                conteo[verbo] = conteo.get(verbo, 0) + 1
        print(f"cerebro {id_exp}: {n_docs} documentos, {n_eia} archivos del EIA; entre documentos: "
              + (", ".join(f"{v} {n}" for v, n in sorted(conteo.items())) or "ninguna"), flush=True)
    apariciones, filas_org = {}, {}
    locales = ids_locales()
    for id_exp in locales:
        docs, orgs = [], {}
        for fila in relevantes(id_exp):
            archivos = (fila.get("archivos") or "").split()
            if not archivos:
                continue
            corto, sede = organismo(fila.get("emisor", ""))
            apariciones.setdefault(corto, []).append((id_exp, sede, fila.get("clase", ""), fecha_iso(fila.get("fecha"))))
            orgs.setdefault(corto, []).append(fila)
            filas_org.setdefault(corto, {}).setdefault(id_exp, []).append(fila)
            docs += [(slug(a), titulo_documento(fila, a, archivos[0])) for a in archivos
                     if (CEREBRO / "documentos" / id_exp / f"{slug(a)}.md").exists()]
        eia = sorted(p.stem for p in (CEREBRO / "eia" / id_exp).glob("*.md"))
        cambios += escribir(CEREBRO / "proyectos" / f"{id_exp}.md", pagina_proyecto(id_exp, meta(id_exp), orgs, docs, eia))
    for corto, ap in apariciones.items():
        cambios += escribir(CEREBRO / "organismos" / f"{slug(corto)}.md", pagina_organismo(corto, ap, filas_org.get(corto)))
    print(f"cerebro: {cambios} páginas nuevas o cambiadas en {CEREBRO} "
          f"({len(locales)} proyectos, {len(apariciones)} organismos)", flush=True)
    return cambios


# ---------------------------------------------------------------- gbrain

LLAMA_URL = os.environ.get("CEREBRO_LLAMA_URL") or "http://127.0.0.1:8090"
EMBED = ("qwen3-embedding", "Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0", 1024)  # alias, repo HF, dimensiones
CHAT = ("qwen3.5-9b", os.environ.get("CEREBRO_CHAT_HF") or "unsloth/Qwen3.5-9B-GGUF:Q4_K_M")
TIERS = ["models.default", "models.tier.utility", "models.tier.reasoning", "models.tier.deep", "models.tier.subagent"]


def config_gbrain():
    p = GBRAIN_HOME / ".gbrain" / "config.json"
    try:
        return json.loads(p.read_text(encoding="utf8"))
    except (OSError, json.JSONDecodeError):
        return {}


def modo_local():
    """Pedido con CEREBRO_LOCAL=1, o ya configurado (embeddings de llama-server activos en el cerebro)."""
    cfg = config_gbrain()
    configurado = str(cfg.get("embedding_model", "")).startswith("llama-server:") and not cfg.get("embedding_disabled")
    return os.environ.get("CEREBRO_LOCAL") == "1" or configurado


def chat_inkling():
    return os.environ.get("CEREBRO_CHAT") == "inkling" and bool(os.environ.get("OPENAI_API_KEY") and os.environ.get("OPENAI_BASE_URL"))


def chat_local():
    return os.environ.get("CEREBRO_CHAT") == "local"


def modelo_chat():
    """Modelo de gbrain para los niveles de chat, o None (sin LLM: las fases que lo usan se omiten)."""
    if chat_inkling():
        return f"litellm:{os.environ.get('INKLING_MODEL') or 'inkling-2-mini'}"
    if chat_local():
        return f"llama-server:{CHAT[0]}"
    return None


def entorno():
    # gbrain toma OPENAI_API_KEY del entorno (y del .env del directorio): con la clave de inkling intentaría usar OpenAI.
    # Se la quita siempre; si se pidió chat con inkling, va por LITELLM_* más abajo.
    env = {k: v for k, v in os.environ.items() if k not in ("OPENAI_API_KEY", "OPENAI_BASE_URL")}
    env["GBRAIN_HOME"] = str(GBRAIN_HOME.resolve())
    if modo_local() or chat_local():
        env["LLAMA_SERVER_BASE_URL"] = LLAMA_URL.rstrip("/") + "/v1"
    if chat_inkling():  # inkling es compatible con OpenAI: gbrain lo alcanza con su receta litellm
        env["LITELLM_BASE_URL"] = os.environ["OPENAI_BASE_URL"].rstrip("/")
        env["LITELLM_API_KEY"] = os.environ["OPENAI_API_KEY"]
    return env


def preset():
    """Preset del router de llama-server: un proceso por modelo, cargados bajo demanda."""
    p = GBRAIN_HOME / "llama" / "modelos.ini"
    p.parent.mkdir(parents=True, exist_ok=True)
    alias_e, repo_e, _ = EMBED
    alias_c, repo_c = CHAT
    capas = 0 if os.environ.get("CEREBRO_EMBED_CPU") == "1" else 99
    ini = f"""version = 1

[{alias_e}]
n-gpu-layers = {capas}
hf-repo = {repo_e}
embeddings = true
pooling = last
# El KV es compartido entre los 4 slots: con 8192, fragmentos largos en paralelo superan el contexto.
ctx-size = 32768
ubatch-size = 8192
"""
    if chat_local():  # con inkling el router no carga el modelo de chat y la GPU queda para los embeddings
        ini += f"""
[{alias_c}]
hf-repo = {repo_c}
n-gpu-layers = 99
ctx-size = 16384
# Qwen3.5 razona por defecto y gasta el presupuesto de tokens antes de responder; gbrain espera la respuesta directa.
reasoning = off
"""
    escribir(p, ini)
    return p


def comando_servidor():
    puerto = urllib.parse.urlparse(LLAMA_URL).port or 8090
    return [shutil.which("llama-server") or "llama-server", "--host", "127.0.0.1", "--port", str(puerto),
            "--models-preset", str(preset()), "--models-max", "2"]


def servidor_arriba():
    try:
        urllib.request.urlopen(LLAMA_URL.rstrip("/") + "/models", timeout=2).close()
    except urllib.error.HTTPError:
        return True  # responde: hay un servidor escuchando
    except (urllib.error.URLError, OSError):
        return False
    return True


@contextlib.contextmanager
def servidor_local(espera=90):
    """En modo local, asegura llama-server: usa el que esté corriendo o levanta uno y lo apaga al salir (libera la GPU)."""
    if not (modo_local() or chat_local()) or servidor_arriba():
        yield
        return
    if not shutil.which("llama-server"):
        raise SystemExit("modo local sin llama-server en el PATH (paquete llama.cpp)")
    log_path = GBRAIN_HOME / "llama" / "servidor.log"
    log_path.parent.mkdir(parents=True, exist_ok=True)
    with open(log_path, "a", encoding="utf8") as log:
        proc = subprocess.Popen(comando_servidor(), stdout=log, stderr=subprocess.STDOUT)
        try:
            limite = time.time() + espera
            while not servidor_arriba():
                if proc.poll() is not None or time.time() > limite:
                    raise SystemExit(f"llama-server no respondió en {LLAMA_URL}; ver {log_path}")
                time.sleep(0.5)
            print(f"llama-server levantado en {LLAMA_URL} (pid {proc.pid})", flush=True)
            yield
        finally:
            proc.terminate()
            try:
                proc.wait(30)
            except subprocess.TimeoutExpired:
                proc.kill()


def ejecutable():
    """gbrain en el PATH o donde lo deja `bun install -g` (~/.bun/bin), que muchas shells no agregan al PATH."""
    exe = shutil.which("gbrain")
    if exe:
        return exe
    bun = Path(os.environ.get("BUN_INSTALL") or Path.home() / ".bun") / "bin" / "gbrain"
    return str(bun) if bun.is_file() and os.access(bun, os.X_OK) else None


def gbrain(*args, check=True, capturar=False):
    exe = ejecutable()
    if not exe:
        raise FileNotFoundError("gbrain")
    GBRAIN_HOME.mkdir(parents=True, exist_ok=True)
    # cwd = GBRAIN_HOME: gbrain lee el .env del directorio actual y el del repo trae la clave de inkling.
    return subprocess.run([exe, *map(str, args)], env=entorno(), cwd=GBRAIN_HOME, check=check, text=True,
                          capture_output=capturar)


def disponible():
    if ejecutable():
        return True
    print("gbrain no está instalado: se generó el Markdown, pero no se indexó.\n"
          "  Instalar: sudo pacman -S bun && bun install -g github:garrytan/gbrain#stable  (queda en ~/.bun/bin)\n"
          f"  Luego:    python3 -m infrahack.cerebro --gbrain   (cerebro en {GBRAIN_HOME}/.gbrain)", file=sys.stderr)
    return False


PACK = "seia"
TIPOS = [  # (tipo, primitiva de gbrain, prefijo, extra)
    ("proyecto", "concept", "proyectos/", []),
    ("organismo", "entity", "organismos/", ["--expert"]),  # gbrain lo usa para «quién sabe de X»
    ("documento", "temporal", "documentos/", []),
    ("eia", "media", "eia/", []),
]
# (verbo, desde, hacia, inverso). Los verbos documento -> documento van sin tipos: con ellos gbrain infiere el verbo
# para cualquier enlace entre dos documentos y duplicaba aristas (una consolidado_en y otra anexo_de); su tipo lo da
# solo la línea «- verbo [[destino]]».
VERBOS = [
    ("pertenece_a", "documento", "proyecto", None),
    ("emitido_por", "documento", "organismo", None),
    ("anexo_de", None, None, None),
    ("capitulo_de", "eia", "proyecto", None),
    ("cita", None, None, None),
    ("consolidado_en", None, None, None),
    ("sigue_a", None, None, None),
    ("evaluado_por", "proyecto", "organismo", "se_pronuncio_en"),
    ("se_pronuncio_en", "organismo", "proyecto", "evaluado_por"),
]


def iniciar():
    """gbrain init local (PGLite, sin embeddings) en GBRAIN_HOME una sola vez, y el esquema «seia».

    --db-only: la fuente de verdad es el Markdown de salida/cerebro, así que gbrain no necesita su propia carpeta de
    contenido (además se niega a crearla dentro de un repositorio git). La marca se escribe solo si todo terminó, para
    que un init fallido a medias (que igual deja config.json) se repita con --force."""
    marca = GBRAIN_HOME / ".cerebro-iniciado"
    if not marca.exists():
        GBRAIN_HOME.mkdir(parents=True, exist_ok=True)
        gbrain(*args_init(force=(GBRAIN_HOME / ".gbrain" / "config.json").exists()))
        # «- emitido_por [[organismos/x]]» como arista tipada (los verbos los declara esquema()).
        gbrain("config", "set", "line_grammar.enabled", "true")
        # init activa el archivo de conversaciones (guardaría las sesiones de Claude Code en este cerebro) y la
        # mantención automática: este cerebro solo indexa expedientes del SEIA.
        gbrain("transcripts", "archive", "off")
        gbrain("config", "set", "maintenance.auto", "false")
        marca.write_text(datetime.now().isoformat(timespec="seconds") + "\n", encoding="utf8")
    esquema()
    modelos()


def args_init(force=False):
    """--db-only solo antes del primer import: después la carpeta salida/cerebro ya es la fuente registrada del
    cerebro y gbrain se niega a soltarla en un init --force con --db-only."""
    args = ["init", "--pglite", "--non-interactive"]
    if not (GBRAIN_HOME / ".cerebro-importado").exists():
        args.append("--db-only")
    if modo_local():
        args += ["--embedding-model", f"llama-server:{EMBED[0]}", "--embedding-dimensions", str(EMBED[2])]
    else:
        args.append("--no-embedding")
    return args + (["--force"] if force else [])


def modelos():
    """Embeddings (llama-server en modo local) y niveles de chat (inkling o local). Idempotente."""
    if modo_local() and config_gbrain().get("embedding_model") != f"llama-server:{EMBED[0]}":
        gbrain(*args_init(force=True))  # cambia el proveedor de embeddings conservando páginas y esquema
    modelo = modelo_chat()
    marca = GBRAIN_HOME / ".cerebro-chat"
    if modelo and (not marca.exists() or marca.read_text(encoding="utf8").strip() != modelo):
        for clave in TIERS:
            gbrain("config", "set", clave, modelo)
        marca.write_text(modelo + "\n", encoding="utf8")


def esquema():
    """Pack «seia» (fork de gbrain-base-v2) con los tipos y verbos del cerebro. Idempotente: agrega solo lo que falta.
    Sin esto el lint de dream marca cada página como type-undeclared y los verbos no se validan contra los tipos."""
    home = GBRAIN_HOME / ".gbrain"
    archivo = home / "schema-packs" / PACK / "pack.json"
    if not archivo.exists():
        gbrain("schema", "fork", "gbrain-base-v2", PACK)
    config = json.loads((home / "config.json").read_text(encoding="utf8"))
    if config.get("schema_pack") != PACK:
        gbrain("schema", "use", PACK)
    pack = json.loads(archivo.read_text(encoding="utf8"))
    tipos = {t.get("name") for t in pack.get("page_types", [])}
    verbos = {v.get("name"): v for v in pack.get("link_types", [])}
    for tipo, primitiva, prefijo, extra in TIPOS:
        if tipo not in tipos:
            gbrain("schema", "add-type", tipo, "--primitive", primitiva, "--prefix", prefijo, *extra)
    for verbo, desde, hacia, inverso in VERBOS:
        inferencia = verbos.get(verbo, {}).get("inference") or {}
        if verbo in verbos and (inferencia.get("page_type"), inferencia.get("target_type")) == (desde, hacia):
            continue
        if verbo in verbos:  # declarado con otra inferencia (versiones anteriores de este esquema)
            gbrain("schema", "remove-link-type", verbo)
        gbrain("schema", "add-link-type", verbo, *(["--page-type", desde, "--target-type", hacia] if desde else []),
               *(["--inverse", inverso] if inverso else []))


def importar():
    args = ["import", CEREBRO.resolve()]
    if not modo_local():
        args.append("--no-embed")
    gbrain(*args)
    (GBRAIN_HOME / ".cerebro-importado").write_text(datetime.now().isoformat(timespec="seconds") + "\n", encoding="utf8")
    if modo_local():  # lo que import no alcanzó a embeber (p. ej. páginas sin cambios de antes del modo local)
        gbrain("embed", "--stale", "--catch-up")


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


# ---------------------------------------------------------------- visor del grafo

LINEA_RELACION = re.compile(r"^- ([a-z_]+) \[\[([^\]|]+)\]\]$", re.M)
LINEA_MOTIVO = re.compile(r"^- ([a-z_]+) ([a-z0-9][a-z0-9/._-]*): (.+)$", re.M)
CAMPOS_GRAFO = ("titulo", "tipo", "fecha", "expediente", "organismo", "sede", "clase", "ronda", "folio", "paginas", "ocr",
                "archivo", "url", "titular", "region")


def leer_frontmatter(texto):
    if not texto.startswith("---\n"):
        return {}
    cabeza = texto[4:texto.find("\n---", 4)]
    out = {}
    for linea in cabeza.splitlines():
        k, _, v = linea.partition(": ")
        try:
            out[k] = json.loads(v)
        except json.JSONDecodeError:
            out[k] = v
    return out


def datos_grafo():
    """Nodos y aristas tipadas desde el Markdown del cerebro (no toca la base de gbrain).
    evaluado_por/se_pronuncio_en son inversas: basta una para dibujar."""
    nodos, aristas = [], []
    for md in sorted(CEREBRO.rglob("*.md")):
        slug_md = str(md.relative_to(CEREBRO).with_suffix(""))
        texto = md.read_text(encoding="utf8")
        fm = leer_frontmatter(texto)
        nodo = {"id": slug_md, "md": f"../cerebro/{slug_md}.md",
                **{k: fm.get({"titulo": "title", "fecha": "date", "tipo": "type"}.get(k, k)) for k in CAMPOS_GRAFO}}
        nodo["tipo"] = nodo["tipo"] or slug_md.split("/")[0]
        nodo["titulo"] = nodo["titulo"] or slug_md
        if nodo["tipo"] == "proyecto":
            t = nodo["titulo"]
            nodo["corto"] = t if len(t) <= 44 else t[:43].rstrip() + "…"
        nodos.append({k: v for k, v in nodo.items() if v not in (None, "")})
        motivos = {(v, d): m for v, d, m in LINEA_MOTIVO.findall(texto)}
        aristas += [{"s": slug_md, "t": destino, "verbo": verbo, **({"motivo": motivos[(verbo, destino)]}
                                                                   if (verbo, destino) in motivos else {})}
                    for verbo, destino in LINEA_RELACION.findall(texto) if verbo != "se_pronuncio_en"]
    ids = {n["id"] for n in nodos}
    return {"generado": datetime.now().strftime("%Y-%m-%d %H:%M"), "nodes": nodos,
            "links": [a for a in aristas if a["t"] in ids]}


def version_cerebro():
    """Huella barata del Markdown (cantidad, último mtime y tamaño total): cambia cuando el pipeline escribe páginas."""
    n = ultimo = total = 0
    for md in CEREBRO.rglob("*.md"):
        st = md.stat()
        n, ultimo, total = n + 1, max(ultimo, st.st_mtime_ns), total + st.st_size
    return f"{n}-{ultimo}-{total}"


@functools.lru_cache(maxsize=2)
def _datos_json(version):  # la versión es la clave de caché: se recalcula solo si el cerebro cambió
    return json.dumps(datos_grafo(), ensure_ascii=False, separators=(",", ":")).encode()


class _Visor(http.server.SimpleHTTPRequestHandler):
    """Sirve salida/ (texto leído en /cerebro/) y, en /grafo/, el visor con datos calculados en cada versión."""
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".md": "text/plain; charset=utf-8", ".json": "application/json; charset=utf-8"}

    def _responder(self, cuerpo, tipo):
        self.send_response(200)
        self.send_header("Content-Type", tipo)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        ruta = urllib.parse.urlparse(self.path).path
        if ruta in ("/", "/grafo"):
            self.send_response(302)
            self.send_header("Location", "/grafo/")
            self.end_headers()
        elif ruta == "/grafo/":  # el HTML se lee del repo en cada carga: los cambios al visor se ven al recargar
            self._responder((Path(__file__).with_name("recursos") / "grafo.html").read_bytes(), "text/html; charset=utf-8")
        elif ruta == "/grafo/version":
            self._responder(json.dumps({"version": version_cerebro()}).encode(), "application/json")
        elif ruta == "/grafo/datos.json":
            self._responder(_datos_json(version_cerebro()), "application/json; charset=utf-8")
        else:
            super().do_GET()

    def log_message(self, format, *args):  # noqa: A002 (firma de BaseHTTPRequestHandler)
        pass


def servir_grafo(puerto=8765):
    raiz = CEREBRO.parent  # salida/: el texto leído queda en /cerebro/, el visor en /grafo/
    raiz.mkdir(parents=True, exist_ok=True)
    servidor = http.server.ThreadingHTTPServer(("127.0.0.1", puerto), functools.partial(_Visor, directory=str(raiz)))
    print(f"visor del grafo en http://127.0.0.1:{puerto}/grafo/ (se actualiza solo; Ctrl+C para detener)", flush=True)
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        servidor.server_close()


# ---------------------------------------------------------------- CLI

def main(argv):
    if argv and argv[0] == "grafo":
        puerto = int(argv[argv.index("--puerto") + 1]) if "--puerto" in argv else 8765
        servir_grafo(puerto)
        return 0
    if argv and argv[0] == "servidor":
        return subprocess.run(comando_servidor(), check=False).returncode
    if argv and argv[0] == "gbrain":
        if not disponible():
            return 1
        with servidor_local():
            return gbrain(*argv[1:], check=False).returncode
    if argv and argv[0] == "dream":
        if not disponible():
            return 0  # el pipeline sigue sin gbrain; disponible() ya avisó cómo instalarlo
        with servidor_local():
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
        with servidor_local():
            iniciar()
            importar()
            if a.dream:
                dream()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
