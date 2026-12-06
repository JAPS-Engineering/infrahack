#!/usr/bin/env python3
"""Sigue a un lote en descarga: apenas un proyecto termina de bajar (aparece su relevantes.csv),
lo pasa por OCR y extracción con inkling. Un proyecto a la vez para respetar el límite del endpoint.

Uso: python3 -m infrahack.seguir --conjunto mineria [--paralelo 8]
Termina cuando todos los proyectos del conjunto están extraídos (o tras --espera-max minutos sin avance).
"""
import argparse
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

from infrahack import seia  # noqa: E402
from infrahack.extraer_api import cargar_env  # noqa: E402
from infrahack.lote import ids_conjunto  # noqa: E402


def main():
    cargar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("--conjunto", required=True)
    ap.add_argument("--paralelo", type=int, default=8)
    ap.add_argument("--espera-max", type=int, default=30, help="minutos sin descargas nuevas antes de rendirse")
    a = ap.parse_args()
    hechos, ultimo = set(), time.time()
    while True:
        ids = ids_conjunto(a.conjunto)
        listos = [i for i in ids if i not in hechos and (ROOT / "data" / "meta" / i / "relevantes.csv").exists()]
        if not listos:
            if len(hechos) == len(ids):
                print(f"todos extraídos ({len(hechos)})", flush=True)
                return
            if time.time() - ultimo > a.espera_max * 60:
                print(f"sin avance en {a.espera_max} min; faltan {len(ids) - len(hechos)}", flush=True)
                return
            time.sleep(15)
            continue
        for i in listos:
            t = time.time()
            pend = seia.ocr_pendientes(i)
            r = subprocess.run([sys.executable, "-u", "-m", "infrahack.extraer_api", i, "--paralelo", str(a.paralelo)],
                               cwd=ROOT, capture_output=True, text=True)
            total = next((ln for ln in r.stdout.splitlines() if ln.startswith("total")), r.stdout[-200:])
            errores = sum("ERROR" in ln for ln in r.stderr.splitlines())
            print(f"[{len(hechos) + 1}/{len(ids)}] {i}: OCR {len(pend)} PDF; {total.strip()}"
                  f"{f'; {errores} errores' if errores else ''} ({time.time() - t:.0f}s)", flush=True)
            hechos.add(i)
            ultimo = time.time()


if __name__ == "__main__":
    main()
