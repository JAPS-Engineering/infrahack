#!/usr/bin/env python3
"""Proyecto completo: descarga + OCR + cerebro (gbrain) + extracción (inkling) + validación + tablas + Excel.

Uso:
  python3 -m infrahack.pipeline 2159410455 [2149563100 ...]
  python3 -m infrahack.pipeline --sin-dream 2159410455       (indexa en gbrain pero no corre el ciclo dream)
  python3 -m infrahack.pipeline --sin-cerebro 2159410455     (sin gbrain)
  python3 -m infrahack.pipeline --local 2159410455           (gbrain con embeddings y LLM locales vía llama-server; queda activado)
  python3 -m infrahack.pipeline --buscar "Candelaria"        (lista ids, no procesa)
Requiere OPENAI_BASE_URL / OPENAI_API_KEY / INKLING_MODEL en el entorno o en .env.
El paso «cerebro» deja el texto OCR en salida/cerebro/ (Markdown) y, si gbrain está instalado, lo indexa en
salida/gbrain/; al final del lote corre `gbrain dream` una vez. Sin gbrain solo avisa y el pipeline sigue.
"""
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PY = sys.executable


def paso(nombre, cmd):
    t = time.time()
    print(f"\n== {nombre}", flush=True)
    subprocess.run(cmd, cwd=ROOT, check=True)
    print(f"   ({time.time() - t:.0f}s)", flush=True)


def main(args):
    if not args or args[0] in {"-h", "--help"}:
        print(__doc__)
        return
    if args[0] == "--buscar":
        subprocess.run([PY, "-m", "infrahack.seia", "buscar", *args[1:]], cwd=ROOT, check=True)
        return
    cerebro = "--sin-cerebro" not in args
    if "--local" in args:
        os.environ["CEREBRO_LOCAL"] = "1"
    dream = cerebro and "--sin-dream" not in args
    ids = [a for a in args if not a.startswith("--")]
    if not ids or any(not i.isdecimal() for i in ids):
        raise SystemExit("Indica al menos un ID numérico de expediente.")
    for id_exp in ids:
        t0 = time.time()
        paso(f"{id_exp}: descarga + OCR", [PY, "-m", "infrahack.seia", "descargar", id_exp])
        if cerebro:
            paso(f"{id_exp}: cerebro (gbrain import)", [PY, "-m", "infrahack.cerebro", id_exp, "--eia", "--gbrain"])
        paso(f"{id_exp}: extracción", [PY, "-m", "infrahack.extraer_api", id_exp])
        paso(f"{id_exp}: validación", [PY, "-m", "infrahack.validar", id_exp])
        paso(f"{id_exp}: tablas", [PY, "-m", "infrahack.tablas", id_exp])
        paso(f"{id_exp}: excel", [PY, "-m", "infrahack.excel", id_exp])
        print(f"\n{id_exp} listo en {(time.time() - t0) / 60:.1f} min -> salida/{id_exp}/")
    if dream:  # un ciclo de mantención para todo el cerebro, no uno por expediente
        paso("cerebro: gbrain dream", [PY, "-m", "infrahack.cerebro", "dream"])


if __name__ == "__main__":
    main(sys.argv[1:])
