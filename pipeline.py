#!/usr/bin/env python3
"""Proyecto completo: descarga + OCR + extracción (inkling) + validación + tablas + Excel.

Uso:
  python3 pipeline.py 2159410455 [2149563100 ...]
  python3 pipeline.py --buscar "Candelaria"        (lista ids, no procesa)
Requiere OPENAI_BASE_URL / OPENAI_API_KEY / INKLING_MODEL en el entorno o en .env.
"""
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
    for id_exp in args:
        t0 = time.time()
        paso(f"{id_exp}: descarga + OCR", [PY, "seia.py", "descargar", id_exp])
        paso(f"{id_exp}: extracción", [PY, "extraer_api.py", id_exp])
        paso(f"{id_exp}: validación", [PY, "validar.py", id_exp])
        paso(f"{id_exp}: tablas", [PY, "tablas.py", id_exp])
        paso(f"{id_exp}: excel", ["uv", "run", "-q", "--with", "openpyxl", "python3", "excel.py", id_exp])
        print(f"\n{id_exp} listo en {(time.time() - t0) / 60:.1f} min -> salida/{id_exp}/")


if __name__ == "__main__":
    main(sys.argv[1:] or sys.exit(__doc__))
