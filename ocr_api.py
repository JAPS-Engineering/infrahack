#!/usr/bin/env python3
"""OCR con un VLM vía API compatible con OpenAI (inkling). Mismo contrato que ocr.py:
genera <salida>/<pdf>.txt con páginas separadas por '\\f'. Procesa páginas en paralelo.

Uso: .venv-ocr/bin/python ocr_api.py [--paralelo 16] salida_dir a.pdf b.pdf ...
"""
import argparse
import base64
import io
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pypdfium2 as pdfium

sys.path.insert(0, str(Path(__file__).resolve().parent))
from extraer_api import cargar_env  # noqa: E402

LADO_MAX = 1540
PROMPT = ("Transcribe TODO el texto de esta página escaneada, tal cual y en orden de lectura, conservando "
          "numeración, viñetas y tablas (tablas en Markdown). Solo el texto, sin comentarios. "
          "Si la página está en blanco, responde vacío.")


def imagenes(pdf):
    doc = pdfium.PdfDocument(str(pdf))
    out = []
    for i in range(len(doc)):
        pg = doc[i]
        img = pg.render(scale=LADO_MAX / max(pg.get_size())).to_pil().convert("RGB")
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=85)
        out.append(base64.b64encode(buf.getvalue()).decode())
    return out


def transcribir(b64, intentos=8):
    body = json.dumps({"model": os.environ.get("INKLING_MODEL", "inkling-2-mini"), "temperature": 0,
                       "max_tokens": 12000, "reasoning_effort": "low",
                       "messages": [{"role": "user", "content": [
                           {"type": "text", "text": PROMPT},
                           {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + b64}}]}]}).encode()
    for k in range(intentos):
        try:
            req = urllib.request.Request(os.environ["OPENAI_BASE_URL"].rstrip("/") + "/chat/completions", data=body,
                                         headers={"Authorization": "Bearer " + os.environ["OPENAI_API_KEY"],
                                                  "Content-Type": "application/json"})
            d = json.loads(urllib.request.urlopen(req, timeout=600).read())
            return (d["choices"][0]["message"].get("content") or "").strip()
        except Exception as e:  # noqa: BLE001
            if k == intentos - 1:
                raise
            espera = min(5 * 2 ** k, 120)
            if getattr(e, "code", None) == 429:
                espera = max(espera, float(e.headers.get("Retry-After") or 0))
            print(f"  reintento {k + 1} en {espera:.0f}s: {e}", file=sys.stderr, flush=True)
            time.sleep(espera)


def main():
    cargar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("--paralelo", type=int, default=int(os.environ.get("OCR_PARALELO", 8)))
    ap.add_argument("salida")
    ap.add_argument("pdfs", nargs="+")
    a = ap.parse_args()
    out = Path(a.salida)
    out.mkdir(parents=True, exist_ok=True)
    trabajos = [(pdf, i, b) for pdf in map(Path, a.pdfs) for i, b in enumerate(imagenes(pdf))]
    t0 = time.time()
    with ThreadPoolExecutor(a.paralelo) as ex:
        textos = list(ex.map(lambda t: transcribir(t[2]), trabajos))
    por_pdf = {}
    for (pdf, i, _), t in zip(trabajos, textos):
        por_pdf.setdefault(pdf, {})[i] = t
    for pdf, pags in por_pdf.items():
        (out / (pdf.stem + ".txt")).write_text("\f".join(pags[i] for i in sorted(pags)), encoding="utf8")
    dt = time.time() - t0
    print(f"{len(trabajos)} páginas en {dt:.0f}s ({dt / max(len(trabajos), 1):.1f}s/pág en pared, paralelo {a.paralelo})")


if __name__ == "__main__":
    main()
