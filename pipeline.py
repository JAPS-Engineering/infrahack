#!/usr/bin/env python3
"""Proyecto completo: descarga + OCR + cerebro (gbrain) + extracción (inkling) + validación + tablas + Excel.

Uso:
  python3 pipeline.py 2159410455 [2149563100 ...]
  python3 pipeline.py --sin-dream 2159410455       (indexa en gbrain pero no corre el ciclo dream)
  python3 pipeline.py --sin-cerebro 2159410455     (sin gbrain)
  python3 pipeline.py --local 2159410455           (gbrain con embeddings y LLM locales vía llama-server; queda activado)
  python3 pipeline.py --buscar "Candelaria"        (lista ids, no procesa)
Requiere OPENAI_BASE_URL / OPENAI_API_KEY / INKLING_MODEL en el entorno o en .env.
El paso «cerebro» deja el texto OCR en salida/cerebro/ (Markdown) y, si gbrain está instalado, lo indexa en
salida/gbrain/; al final del lote corre `gbrain dream` una vez. Sin gbrain solo avisa y el pipeline sigue.
"""
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PY = sys.executable


def paso(nombre, cmd):
    t = time.time()
    print(f"\n== {nombre}", flush=True)
    subprocess.run(cmd, cwd=ROOT, check=True)
    print(f"   ({time.time() - t:.0f}s)", flush=True)


def main(args):
    if args and args[0] == "--buscar":
        subprocess.run([PY, "seia.py", "buscar", *args[1:]], cwd=ROOT, check=True)
        return
    cerebro = "--sin-cerebro" not in args
    if "--local" in args:
        os.environ["CEREBRO_LOCAL"] = "1"
    dream = cerebro and "--sin-dream" not in args
    for id_exp in [a for a in args if not a.startswith("--")]:
        t0 = time.time()
        paso(f"{id_exp}: descarga + OCR", [PY, "seia.py", "descargar", id_exp])
        if cerebro:
            paso(f"{id_exp}: cerebro (gbrain import)", [PY, "cerebro.py", id_exp, "--eia", "--gbrain"])
        paso(f"{id_exp}: extracción", [PY, "extraer_api.py", id_exp])
        paso(f"{id_exp}: validación", [PY, "validar.py", id_exp])
        paso(f"{id_exp}: tablas", [PY, "tablas.py", id_exp])
        paso(f"{id_exp}: excel", ["uv", "run", "-q", "--with", "openpyxl", "python3", "excel.py", id_exp])
        print(f"\n{id_exp} listo en {(time.time() - t0) / 60:.1f} min -> salida/{id_exp}/")
    if dream:  # un ciclo de mantención para todo el cerebro, no uno por expediente
        paso("cerebro: gbrain dream", [PY, "cerebro.py", "dream"])


if __name__ == "__main__":
    main(sys.argv[1:] or sys.exit(__doc__))
