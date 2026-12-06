#!/usr/bin/env python3
"""Describe las figuras de los PDF de un EIA con un modelo de visión (inkling) para que los revisores las «lean».

Detecta páginas con pie «Figura/Gráfico/Lámina/Fig. N» y poca densidad de texto, las renderiza y pide una
descripción estructurada (tipo, ejes, escalas, unidades, leyenda, valores legibles y anomalías).
Salida: data/eia/<id>/figuras/fig_<doc>_p<N>.txt (+ indice.json).

Uso: .venv-ocr/bin/python figuras.py <id> [--filtro "3.9|3.8"] [--max-por-doc 25] [--paralelo 8]
"""
import argparse
import base64
import io
import json
import os
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from extraer_api import cargar_env  # noqa: E402

LADO_MAX = 1800
PIE = re.compile(r"(?i)\b(figura|gr[áa]fico|l[áa]mina|fig\.)\s*N?°?\s*\d")
PROMPT = """Eres un revisor técnico ambiental. Describe esta página de un Estudio de Impacto Ambiental para que otro
revisor, que no puede ver la imagen, pueda evaluarla. Responde en español, en texto plano con estas secciones:
TIPO: (diagrama de Stiff, diagrama de Piper, mapa, perfil/corte, serie de tiempo, gráfico de dispersión, tabla en imagen, esquema, foto, otro)
TÍTULO Y NÚMERO: (tal como aparece)
EJES, ESCALAS Y UNIDADES: (de cada panel; indica si distintos paneles usan escalas distintas)
LEYENDA Y SÍMBOLOS:
VALORES LEGIBLES: (los datos que se puedan leer: puntos, muestras, cotas, concentraciones, coordenadas)
ANOMALÍAS: (escalas inconsistentes entre paneles, unidades que no calzan, valores fuera de rango, ejes sin rótulo,
  ausencia de norma o límite de referencia, coordenadas o fechas que no calzan con el texto; «ninguna» si no hay)
No inventes valores que no se lean. Si la página no tiene figuras, responde solo: SIN FIGURA."""


def paginas_con_figura(pdf, max_por_doc):
    try:
        doc = pdfium.PdfDocument(str(pdf))
    except Exception as e:  # noqa: BLE001  (PDF dañado o cifrado: se omite)
        print(f"  omito {pdf.name}: {e}", file=sys.stderr, flush=True)
        return []
    out = []
    for i in range(len(doc)):
        pg = doc[i]
        try:
            txt = pg.get_textpage().get_text_range()
        except Exception:  # noqa: BLE001
            txt = ""
        if PIE.search(txt) and len(txt.strip()) < 1500:
            out.append(i)
        if len(out) >= max_por_doc:
            break
    return out


def render(pdf, i):
    pg = pdfium.PdfDocument(str(pdf))[i]
    img = pg.render(scale=LADO_MAX / max(pg.get_size())).to_pil().convert("RGB")
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


def describir(b64, intentos=6):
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
                return f"ERROR: {e}"
            time.sleep(min(5 * 2 ** k, 90))


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "_", s)[:60].strip("_")


def main():
    cargar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--filtro", default="", help="regex sobre la ruta del PDF")
    ap.add_argument("--max-por-doc", type=int, default=25)
    ap.add_argument("--paralelo", type=int, default=8)
    a = ap.parse_args()
    base = ROOT / "data" / "eia" / a.id
    pdfs = sorted(p for p in (base / "pdf").rglob("*.pdf") if not a.filtro or re.search(a.filtro, str(p)))
    out = base / "figuras"
    out.mkdir(parents=True, exist_ok=True)
    trabajos = []
    for pdf in pdfs:
        for i in paginas_con_figura(pdf, a.max_por_doc):
            destino = out / f"fig_{slug(pdf.stem)}_p{i + 1}.txt"
            if not destino.exists():
                trabajos.append((pdf, i, destino))
    print(f"{len(pdfs)} PDF, {len(trabajos)} páginas con figura por describir", flush=True)
    t0 = time.time()

    # pypdfium2 no es seguro entre hilos: se renderiza todo en el hilo principal y solo la API va en paralelo
    trabajos = [(pdf, i, destino, render(pdf, i)) for pdf, i, destino in trabajos]

    def uno(t):
        pdf, i, destino, b64 = t
        desc = describir(b64)
        if desc and not desc.startswith("SIN FIGURA") and not desc.startswith("ERROR"):
            destino.write_text(f"[Figura descrita por modelo de visión: {pdf.name}, página {i + 1}]\n{desc}\n", encoding="utf8")
            return 1
        return 0

    with ThreadPoolExecutor(a.paralelo) as ex:
        n = sum(ex.map(uno, trabajos))
    indice = sorted(p.name for p in out.glob("fig_*.txt"))
    (out / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding="utf8")
    print(f"{n} figuras descritas en {time.time() - t0:.0f}s -> {out} ({len(indice)} en total)")


if __name__ == "__main__":
    main()
