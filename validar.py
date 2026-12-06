#!/usr/bin/env python3
"""Valida data/obs/<id>/*.jsonl: JSON, claves de taxonomía, citas presentes en el texto fuente
y cobertura (todo oficio OBSERVACIONES/PAC tiene filas).

Uso: python3 validar.py 2159410455
"""
import csv
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def claves_taxonomia():
    t = (ROOT / "taxonomia.md").read_text(encoding="utf8")
    secciones = {}
    for bloque in re.split(r"\n## ", t)[1:]:
        nombre = bloque.split("\n", 1)[0].strip().split()[0]
        secciones[nombre] = set(re.findall(r"`([a-z0-9_]+)`", bloque))
    return secciones


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "", s)


def main(id_exp):
    tax = claves_taxonomia()
    obs_dir = ROOT / "data" / "obs" / id_exp
    txt_dir = ROOT / "data" / "text" / id_exp
    problemas = Counter()
    ejemplos = []
    por_archivo = Counter()
    total = 0
    for p in sorted(obs_dir.glob("*.jsonl")):
        fuente = p.stem.split("__")[0]
        txtp = txt_dir / (fuente + ".txt")
        texto = norm(txtp.read_text(encoding="utf8")) if txtp.exists() else ""
        escaneo = len(texto) < 500
        for n, linea in enumerate(p.read_text(encoding="utf8").splitlines(), 1):
            if not linea.strip():
                continue
            total += 1
            try:
                o = json.loads(linea)
            except json.JSONDecodeError:
                problemas["json_invalido"] += 1
                ejemplos.append(f"{p.name}:{n} JSON inválido")
                continue
            por_archivo[fuente] += 1
            for campo in ("capitulo_icsara", "componente", "tipo_solicitud"):
                if o.get(campo) not in tax.get(campo, set()):
                    problemas[f"{campo}_fuera_taxonomia"] += 1
                    ejemplos.append(f"{p.name}:{n} {campo}={o.get(campo)!r}")
            if o.get("tipo_actor") == "PAC" and o.get("tipo_observante") not in tax.get("tipo_observante", set()):
                problemas["tipo_observante_fuera_taxonomia"] += 1
            cita = norm(o.get("cita", ""))
            if not escaneo:
                if len(cita) < 15:
                    problemas["cita_vacia"] += 1
                elif cita[:40] not in texto and cita[-40:] not in texto:
                    problemas["cita_no_encontrada"] += 1
                    ejemplos.append(f"{p.name}:{n} cita no encontrada: {o.get('cita', '')[:80]!r}")
    # cobertura
    rel = list(csv.DictReader(open(ROOT / "data" / "meta" / id_exp / "relevantes.csv", encoding="utf8")))
    sin_filas = [r["archivos"].split()[0] for r in rel
                 if r["clase"] in ("OBSERVACIONES", "PAC") and r["archivos"]
                 and por_archivo[r["archivos"].split()[0]] == 0]
    print(f"filas: {total}  archivos con filas: {len(por_archivo)}")
    for k, v in problemas.most_common():
        print(f"  {k}: {v}")
    if sin_filas:
        print("oficios sin filas:")
        for s in sin_filas:
            print("  ", s)
    for e in ejemplos[:40]:
        print("  ·", e)
    print("\nfilas por archivo:")
    for k, v in sorted(por_archivo.items()):
        print(f"  {v:4d}  {k}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "2159410455")
