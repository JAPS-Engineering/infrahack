"""Crear un proyecto de Marlos: EIA a texto, índice de páginas, entrelazado y organismos sugeridos.

Entrada por id del SEIA ya descargado (data/eia/<id>/) o por PDFs subidos. Con un id, la corrida es **a ciegas**:
solo se copian los textos del EIA; los oficios, el ICSARA (data/text/<id>) y data/meta/<id>/relevantes.csv no se
copian ni se leen. Todo se informa como eventos (docs/marlos/diseno.md).
"""
import json
import re
import shutil
import subprocess
import sys
import unicodedata
import uuid
import zipfile
from pathlib import Path

from . import DATA, ROOT, SALIDA
from .documentos import RX_PAS, Documento, analizar, densidades
from .entrelazar import entrelazar
from .eventos import Registro
from .seleccion import sugerir

MIN_CHARS_PAG = 400  # menos texto por página que esto: PDF escaneado, va a OCR
ORDEN_TIPO = {"capitulo": 0, "seccion": 1, "anexo": 2, "apendice": 3, "documento": 4, "otro": 5, "indice": 6}
CAMPOS_META = ("proyecto", "tipo_presentacion", "sector", "tipologia", "region", "comuna", "titular")


def slug(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:40] or "proyecto"


def carpeta_eia(id_seia: str) -> Path | None:
    for c in (DATA / "eia" / id_seia / "txt", DATA / "eia" / id_seia / "eia" / "txt"):
        if c.is_dir() and any(c.glob("*.txt")):
            return c
    return None


def meta_seia(id_seia: str) -> dict:
    """Datos públicos del expediente (nombre, sector, región); no incluyen observaciones."""
    p = DATA / "meta" / id_seia / "meta.json"
    if p.exists():
        m = json.loads(p.read_text(encoding="utf8"))
        return {k: m.get(k, "") for k in CAMPOS_META}
    return {}


# ---------------------------------------------------------------- PDFs a texto

def texto_de_pdf(pdf: Path, destino: Path) -> tuple[Path, bool]:
    """-> (txt, necesita_ocr). pdftotext -layout conserva \\f entre páginas."""
    txt = destino / (pdf.stem + ".txt")
    subprocess.run(["pdftotext", "-layout", str(pdf), str(txt)], check=False, stderr=subprocess.DEVNULL)
    if not txt.exists():
        txt.write_text("", encoding="utf8")
    texto = txt.read_text(encoding="utf8", errors="replace")
    paginas = max(texto.count("\f"), 1)
    return txt, len(texto.strip()) / paginas < MIN_CHARS_PAG


def ocr(pdfs: list[Path], destino: Path) -> bool:
    """OCR por la API de visión de inkling (ocr_api.py, sin GPU). Necesita el entorno .venv-ocr y la clave en .env."""
    py = ROOT / ".venv-ocr" / "bin" / "python"
    if not pdfs or not py.exists():
        return False
    r = subprocess.run([str(py), str(ROOT / "ocr_api.py"), str(destino), *map(str, pdfs)], check=False)
    return r.returncode == 0


def pdfs_de(archivos: list[Path], destino_pdf: Path) -> list[Path]:
    """Copia PDFs y abre ZIP (solo sus PDF, aplanando rutas con «__» como el SEIA)."""
    destino_pdf.mkdir(parents=True, exist_ok=True)
    out = []
    for a in map(Path, archivos):
        if a.suffix.lower() == ".zip":
            with zipfile.ZipFile(a) as z:
                for info in z.infolist():
                    if info.filename.lower().endswith(".pdf"):
                        nombre = "__".join(Path(info.filename).with_suffix("").parts)[-120:] + ".pdf"
                        (destino_pdf / nombre).write_bytes(z.read(info))
                        out.append(destino_pdf / nombre)
        elif a.suffix.lower() == ".pdf":
            shutil.copy(a, destino_pdf / a.name)
            out.append(destino_pdf / a.name)
    return out


# ---------------------------------------------------------------- proyecto

def nuevo_id(origen: dict) -> str:
    return f"seia-{origen['seia_id']}" if origen.get("seia_id") else f"{slug(origen.get('nombre', ''))}-{uuid.uuid4().hex[:6]}"


def crear(seia_id: str | None = None, archivos: list[Path] | None = None, nombre: str = "", ciego: bool = True,
          meta: dict | None = None, proyecto: str | None = None) -> Path:
    """Crea (o rehace) el proyecto y corre la ingesta completa. -> carpeta del proyecto."""
    origen = {"seia_id": seia_id, "nombre": nombre}
    pid = proyecto or nuevo_id(origen)
    base = SALIDA / pid
    eia = base / "eia"
    if eia.exists():
        shutil.rmtree(eia)
    eia.mkdir(parents=True)
    for viejo in ("eventos.jsonl", "enlaces.jsonl"):
        (base / viejo).unlink(missing_ok=True)
    reg = Registro(base / "eventos.jsonl")
    datos = {**(meta_seia(seia_id) if seia_id else {}), **(meta or {})}
    if nombre:
        datos["proyecto"] = nombre
    info = {"id": pid, "origen": "seia" if seia_id else "pdf", "seia_id": seia_id, "ciego": bool(seia_id and ciego),
            "nombre": datos.get("proyecto") or nombre or pid, **{k: datos.get(k, "") for k in CAMPOS_META if k != "proyecto"},
            "estado": "ingesta"}
    (base / "proyecto.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf8")

    if seia_id:
        fuente = carpeta_eia(seia_id)
        if fuente is None:
            reg.emitir("error", donde="ingesta", mensaje=f"el EIA de {seia_id} no está descargado en data/eia/{seia_id}")
            raise FileNotFoundError(f"data/eia/{seia_id}: sin textos del EIA (descargar con evaluador.descarga)")
        txts = sorted(fuente.glob("*.txt"))
        reg.emitir("ingesta_estado", fase="copia", hecho=0, total=len(txts))
        for t in txts:
            shutil.copy(t, eia / t.name)
        reg.emitir("ingesta_estado", fase="copia", hecho=len(txts), total=len(txts))
        if info["ciego"]:  # registro de lo que NO se usa, para la comparación final
            (base / "ciego.json").write_text(json.dumps({"seia_id": seia_id, "ocultos": [
                f"data/text/{seia_id}", f"data/meta/{seia_id}/relevantes.csv", f"data/obs/{seia_id}"]}, indent=1), encoding="utf8")
    else:
        pdfs = pdfs_de(archivos or [], base / "pdf")
        reg.emitir("ingesta_estado", fase="texto", hecho=0, total=len(pdfs))
        escaneados = []
        for i, pdf in enumerate(pdfs, 1):
            _, necesita = texto_de_pdf(pdf, eia)
            if necesita:
                escaneados.append(pdf)
            reg.emitir("ingesta_estado", fase="texto", hecho=i, total=len(pdfs))
        if escaneados:
            reg.emitir("ingesta_estado", fase="ocr", hecho=0, total=len(escaneados))
            if not ocr(escaneados, eia):
                reg.emitir("error", donde="ocr", mensaje=f"{len(escaneados)} PDF escaneados quedaron sin OCR")
            reg.emitir("ingesta_estado", fase="ocr", hecho=len(escaneados), total=len(escaneados))

    # índice y documentos
    docs, textos = analizar(eia)
    rel, faltantes = entrelazar(docs, textos)
    todos: list[Documento] = sorted(docs, key=lambda d: (ORDEN_TIPO.get(d.tipo, 9), d.capitulo or 99, d.anexo or "", d.doc)) + faltantes
    reg.emitir("ingesta_estado", fase="indice", hecho=0, total=len(todos))
    indice = {}
    for d in todos:
        indice[d.doc] = d.a_dict()
        reg.emitir("documento_agregado", doc=d.doc, titulo=d.titulo, paginas=d.paginas, capitulo=d.capitulo,
                   tipo=d.tipo, rol=d.rol, anexo=d.anexo, faltante=d.faltante)
    (base / "indice.json").write_text(json.dumps(indice, ensure_ascii=False), encoding="utf8")

    reg.emitir("ingesta_estado", fase="enlaces", hecho=0, total=len(rel))
    with open(base / "enlaces.jsonl", "w", encoding="utf8") as fh:
        for r in rel:
            fh.write(json.dumps(r, ensure_ascii=False) + "\n")
            reg.emitir("enlace_agregado", **r)

    # organismos que aplican
    texto = "\n".join("\n".join(textos[d.doc]) for d in docs if d.tipo != "indice")
    pas = {m.group(1) or m.group(2) for m in RX_PAS.finditer(texto)}
    organismos = sugerir(info, densidades(texto), pas, excluir=seia_id if info["ciego"] else None)
    (base / "organismos.json").write_text(json.dumps(organismos, ensure_ascii=False, indent=1), encoding="utf8")
    reg.emitir("ingesta_estado", fase="organismos", hecho=0, total=len(organismos))
    for o in organismos:
        reg.emitir("organismo_sugerido", **o)
    info["estado"] = "lista"
    info["resumen"] = {"documentos": len(docs), "faltantes": len(faltantes), "paginas": sum(d.paginas for d in docs),
                       "enlaces": len(rel), "organismos_sugeridos": sum(o["sugerido"] for o in organismos),
                       "pas_citados": sorted(pas)}
    (base / "proyecto.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf8")
    reg.emitir("ingesta_estado", fase="lista", hecho=1, total=1)
    print(f"{pid}: {len(docs)} documentos ({info['resumen']['paginas']} páginas), {len(faltantes)} faltantes, "
          f"{len(rel)} relaciones, {info['resumen']['organismos_sugeridos']} organismos sugeridos -> {base}",
          file=sys.stderr)
    return base
