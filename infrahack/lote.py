#!/usr/bin/env python3
"""Procesa un lote de proyectos de una búsqueda del SEIA, de punta a punta.

  1. busca (filtros) y registra metadatos en data/proyectos.csv
  2. descarga oficios / ICSARA / anexos PAC (N procesos en paralelo, sin OCR)
  3. OCR de escaneados (inkling por defecto)
  4. extracción con inkling (una sola cola, concurrencia limitada)
  5. validación (resumen por proyecto)
  6. tablas y Excel del conjunto (salida/<conjunto>/)

Uso:
  python3 -m infrahack.lote --conjunto mineria --sector 2 --tipologia i1 --desde 01/01/2018 [--incluir-existentes]
  python3 -m infrahack.lote --conjunto mineria --ids 2159410455 2145805600 ...     (sin búsqueda)
"""
import argparse
import csv
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

from infrahack import seia  # noqa: E402
from infrahack.extraer_api import cargar_env  # noqa: E402

SECTORES = {2: "Mineria", 7: "Energia", 8: "Inmobiliarios", 6: "Saneamiento", 10: "Portuaria", 14: "Transporte",
            13: "Hidraulica", 16: "Fabriles", 18: "Agropecuario", 5: "Pesca/Acuicultura", 11: "Forestal",
            15: "Equipamiento", 12: "Planificacion", 17: "Otros"}
CAMPOS = ["id_expediente", "proyecto", "tipo_presentacion", "sector", "tipologia", "region", "comuna", "titular",
          "inversion_musd", "fecha_presentacion", "fecha_calificacion", "estado", "razon_ingreso", "conjuntos"]
PY = sys.executable


def registrar(filas, sector, conjunto):
    p = ROOT / "data" / "proyectos.csv"
    reg = {r["id_expediente"]: r for r in csv.DictReader(open(p, encoding="utf8"))} if p.exists() else {}
    for x in filas:
        i = x["EXPEDIENTE_ID"]
        r = reg.get(i) or {
            "id_expediente": i, "proyecto": x["EXPEDIENTE_NOMBRE"], "tipo_presentacion": x["WORKFLOW_DESCRIPCION"],
            "sector": SECTORES.get(sector, ""), "tipologia": x.get("TIPO_PROYECTO", ""),
            "region": x.get("REGION_NOMBRE", ""), "comuna": x.get("COMUNA_NOMBRE", ""), "titular": x.get("TITULAR", ""),
            "inversion_musd": x.get("INVERSION_MM_FORMAT", "").replace(".", "").replace(",", "."),
            "fecha_presentacion": x.get("FECHA_PRESENTACION_FORMAT", ""), "fecha_calificacion": "",
            "estado": x.get("ESTADO_PROYECTO", ""), "razon_ingreso": x.get("RAZON_INGRESO", ""), "conjuntos": ""}
        cs = set(filter(None, (r.get("conjuntos") or "").split(";"))) | {conjunto}
        r["conjuntos"] = ";".join(sorted(cs))
        reg[i] = r
        d = ROOT / "data" / "meta" / i
        d.mkdir(parents=True, exist_ok=True)
        (d / "meta.json").write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding="utf8")
    with open(p, "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=CAMPOS, extrasaction="ignore")
        w.writeheader()
        w.writerows({c: r.get(c, "") for c in CAMPOS} for r in reg.values())


def ids_conjunto(conjunto):
    p = ROOT / "data" / "proyectos.csv"
    return [r["id_expediente"] for r in csv.DictReader(open(p, encoding="utf8"))
            if conjunto in (r.get("conjuntos") or "").split(";")]


def descargar(ids, procesos):
    logs = ROOT / "data" / "logs"
    logs.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, SEIA_SIN_OCR="1")

    def uno(i):
        if (ROOT / "data" / "meta" / i / "relevantes.csv").exists():
            return i, "ya descargado"
        with open(logs / f"descarga_{i}.log", "w") as fh:
            r = subprocess.run([PY, "-u", "-m", "infrahack.seia", "descargar", i], cwd=ROOT, stdout=fh, stderr=subprocess.STDOUT, env=env)
        return i, "ok" if r.returncode == 0 else f"ERROR {r.returncode}"

    with ThreadPoolExecutor(procesos) as ex:
        for i, estado in ex.map(uno, ids):
            print(f"  descarga {i}: {estado}", flush=True)


def main():
    cargar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("--conjunto", required=True)
    ap.add_argument("--ids", nargs="*")
    ap.add_argument("--sector", type=int)
    ap.add_argument("--tipologia")
    ap.add_argument("--desde", default="")
    ap.add_argument("--hasta", default="")
    ap.add_argument("--todos-estados", action="store_true", help="no filtrar por aprobados")
    ap.add_argument("--procesos", type=int, default=3)
    ap.add_argument("--paralelo", type=int, default=8)
    a = ap.parse_args()
    t0 = time.time()

    if a.ids:
        filas = [{"EXPEDIENTE_ID": i, "EXPEDIENTE_NOMBRE": "", "WORKFLOW_DESCRIPCION": ""} for i in a.ids]
    else:
        filas = seia.buscar("", eia=True, aprobado=not a.todos_estados, sector=a.sector, desde=a.desde, hasta=a.hasta)
        if a.tipologia:
            filas = [x for x in filas if x.get("TIPO_PROYECTO") == a.tipologia]
    registrar(filas, a.sector, a.conjunto)
    ids = ids_conjunto(a.conjunto)
    print(f"[1] {len(filas)} proyectos de la búsqueda; conjunto '{a.conjunto}': {len(ids)} proyectos", flush=True)

    print("[2] descarga", flush=True)
    descargar(ids, a.procesos)
    ids = [i for i in ids if (ROOT / "data" / "meta" / i / "relevantes.csv").exists()]

    print("[3] OCR", flush=True)
    for i in ids:
        pend = seia.ocr_pendientes(i)
        if pend:
            print(f"  {i}: {len(pend)} PDF", flush=True)

    print("[4] extracción", flush=True)
    subprocess.run([PY, "-u", "-m", "infrahack.extraer_api", *ids, "--paralelo", str(a.paralelo)], cwd=ROOT, check=False)

    print("[5] validación", flush=True)
    for i in ids:
        r = subprocess.run([PY, "-m", "infrahack.validar", i], cwd=ROOT, capture_output=True, text=True)
        lineas = r.stdout.splitlines()
        probl = [ln.strip() for ln in lineas if ln.startswith("  ") and ":" in ln and not ln.startswith("  ·")
                 and not ln.strip()[0].isdigit()][:4]
        print(f"  {i} {lineas[0] if lineas else r.stderr[-200:]}  {' | '.join(probl)}", flush=True)

    print("[6] tablas y Excel", flush=True)
    subprocess.run([PY, "-m", "infrahack.tablas", "--nombre", a.conjunto, *ids], cwd=ROOT, check=False)
    subprocess.run([PY, "-m", "infrahack.excel", a.conjunto], cwd=ROOT, check=False)
    print(f"listo en {(time.time() - t0) / 60:.1f} min -> salida/{a.conjunto}/", flush=True)


if __name__ == "__main__":
    main()
