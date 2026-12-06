"""Descarga los archivos de un documento del titular (EIA, Adenda) desde el SEIA y los pasa a texto.

El SEIA lista los archivos de un documento en ``elementosFisicos/enviados.php``. Los PDF se pasan a
texto con ``pdftotext -layout`` (los saltos de página quedan como ``\\f``, que usamos para citar la
página). De los zip solo se extraen capas (KMZ/KML/SHP) y PDF, con rutas saneadas.

Uso:
  python3 -m evaluador.descarga 2161730166 2161730170 --version eia [--filtro REGEX]
  python3 -m evaluador.descarga 2161730166 --listar
"""
from __future__ import annotations

import argparse
import csv
import re
import subprocess
import sys
import urllib.parse
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from infrahack import seia  # noqa: E402

EXT_ZIP = {".kmz", ".kml", ".shp", ".shx", ".dbf", ".prj", ".cpg", ".pdf"}
MAX_ZIP_MB = 400


def _http(url: str, timeout: int = 180) -> tuple[bytes, str, str]:
    res = seia.http(url, timeout=timeout)
    if res is None:
        raise RuntimeError(f"sin respuesta: {url}")
    return res


def archivos_documento(id_exp: str, id_doc: str) -> list[str]:
    url = f"{seia.BASE}/elementosFisicos/enviados.php?id_documento={id_doc}&idExpediente={id_exp}"
    raw, _, final = _http(url)
    s = raw.decode("latin1", errors="replace")
    out: list[str] = []
    for l in re.findall(r"""href=['"]([^'"]+)['"]""", s):
        if re.search(r"/archivos/.+\.(pdf|zip|kmz|kml)$", l, re.I):
            u = urllib.parse.quote(urllib.parse.urljoin(final, l), safe=":/?&=%#")
            if u not in out:
                out.append(u)
    return out


def documentos_titular(id_exp: str) -> list[dict[str, str]]:
    p = seia.DATA / "meta" / id_exp / "documentos.csv"
    if p.exists():
        with open(p, encoding="utf8") as fh:
            filas = list(csv.DictReader(fh))
    else:
        filas = seia.documentos(id_exp)
    claves = ("estudio de impacto ambiental", "adenda")
    return [f for f in filas if f["tipo"].strip().lower().startswith(claves)]


def extraer_zip(zpath: Path, destino: Path) -> list[Path]:
    """Extrae solo capas y PDF; aplana rutas para evitar escapes de directorio."""
    hechos: list[Path] = []
    try:
        with zipfile.ZipFile(zpath) as z:
            for info in z.infolist():
                nombre = Path(info.filename).name
                if info.is_dir() or Path(nombre).suffix.lower() not in EXT_ZIP or nombre.startswith("."):
                    continue
                prefijo = re.sub(r"[^0-9A-Za-z]+", "_", str(Path(info.filename).parent))[-60:].strip("_")
                dest = destino / (f"{prefijo}__{nombre}" if prefijo else nombre)
                dest.write_bytes(z.read(info))
                hechos.append(dest)
    except zipfile.BadZipFile:
        print(f"  zip inválido: {zpath.name}", file=sys.stderr)
    return hechos


def a_texto(pdf: Path, txt_dir: Path) -> None:
    txt = txt_dir / (pdf.stem + ".txt")
    if not txt.exists():
        subprocess.run(["pdftotext", "-layout", str(pdf), str(txt)], stderr=subprocess.DEVNULL, check=False)


def descargar(id_exp: str, id_doc: str, version: str, filtro: str | None) -> None:
    base = seia.DATA / "eia" / id_exp / version
    dirs = {k: base / k for k in ("pdf", "zip", "capas", "txt")}
    for d in dirs.values():
        d.mkdir(parents=True, exist_ok=True)
    urls = archivos_documento(id_exp, id_doc)
    if filtro:
        urls = [u for u in urls if re.search(filtro, urllib.parse.unquote(u), re.I)]
    print(f"{len(urls)} archivos en {version}", flush=True)
    for k, u in enumerate(urls, 1):
        nombre = Path(urllib.parse.unquote(urllib.parse.urlparse(u).path)).name
        ext = Path(nombre).suffix.lower()
        destino = dirs["pdf" if ext == ".pdf" else "zip" if ext == ".zip" else "capas"] / nombre
        if not destino.exists():
            try:
                data, _, _ = _http(u, timeout=900)
            except Exception as e:  # noqa: BLE001
                print(f"  [{k}] ERROR {nombre}: {e}", file=sys.stderr, flush=True)
                continue
            if len(data) > MAX_ZIP_MB * 2**20:
                print(f"  [{k}] omitido por tamaño {nombre}", flush=True)
                continue
            destino.write_bytes(data)
            print(f"  [{k}/{len(urls)}] {nombre} ({len(data) // 1024} KB)", flush=True)
        if ext == ".pdf":
            a_texto(destino, dirs["txt"])
        elif ext == ".zip":
            for f in extraer_zip(destino, dirs["capas"]):
                if f.suffix.lower() == ".pdf":
                    a_texto(f, dirs["txt"])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("id_exp")
    ap.add_argument("id_doc", nargs="?")
    ap.add_argument("--version", default="eia")
    ap.add_argument("--filtro")
    ap.add_argument("--listar", action="store_true")
    a = ap.parse_args()
    if a.listar or not a.id_doc:
        for f in documentos_titular(a.id_exp):
            doc = re.search(r"idDocumento=(\d+)", f["url"])
            print(f["fecha"], "|", f["tipo"], "|", doc.group(1) if doc else f["url"])
        return
    descargar(a.id_exp, a.id_doc, a.version, a.filtro)


if __name__ == "__main__":
    main()
