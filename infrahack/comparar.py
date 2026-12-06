#!/usr/bin/env python3
"""Compara un .jsonl extraído contra la referencia (data/obs/<id>/) y el texto fuente.
Uso: python3 -m infrahack.comparar archivo_stem dir1 [dir2 ...]"""
import argparse
import json
from difflib import SequenceMatcher
from pathlib import Path

from infrahack.validar import claves_taxonomia, norm

ID = "2159410455"
def cargar(p):
    return [json.loads(l) for l in Path(p).read_text(encoding="utf8").splitlines() if l.strip()]

def evaluar(stem, filas, ref, texto, tax):
    citas_ok = sum(1 for f in filas if len(norm(f.get("cita",""))) >= 15 and
                   norm(f["cita"]) in texto)
    tax_ok = sum(1 for f in filas if all(f.get(c) in tax[c] for c in ("capitulo_icsara","componente","tipo_solicitud")))
    # cobertura: cada fila de referencia, ¿hay una fila con cita que se solape?
    def solapa(a, b):
        a, b = norm(a), norm(b)
        if not a or not b:
            return False
        return a[:40] in b or b[:40] in a or SequenceMatcher(None, a, b).ratio() > 0.6
    cub = sum(1 for r in ref if any(solapa(r["cita"], f.get("cita","")) for f in filas))
    # acuerdo de componente en pares emparejados
    acuerdo = pares = 0
    for r in ref:
        m = next((f for f in filas if solapa(r["cita"], f.get("cita",""))), None)
        if m:
            pares += 1; acuerdo += m.get("componente") == r["componente"]
    return dict(filas=len(filas), citas_literal=f"{citas_ok}/{len(filas)}", taxonomia_ok=f"{tax_ok}/{len(filas)}",
                cubre_ref=f"{cub}/{len(ref)}", mismo_componente=f"{acuerdo}/{pares}")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stem")
    parser.add_argument("directorios", nargs="+", type=Path)
    parser.add_argument("--expediente", default=ID)
    args = parser.parse_args()
    data = Path(__file__).resolve().parents[1] / "data"
    tax = claves_taxonomia()
    texto = norm((data / "text" / args.expediente / (args.stem + ".txt")).read_text(encoding="utf8"))
    referencia = cargar(data / "obs" / args.expediente / (args.stem + ".jsonl"))
    print("referencia (Claude Sonnet, agente):", len(referencia), "filas")
    for directorio in args.directorios:
        filas = cargar(directorio / (args.stem + ".jsonl"))
        print(f"{str(directorio):40s}", evaluar(args.stem, filas, referencia, texto, tax))


if __name__ == "__main__":
    main()
