#!/usr/bin/env python3
"""Compara un .jsonl extraído contra la referencia (data/obs/<id>/) y el texto fuente.
Uso: python3 comparar.py archivo_stem dir1 [dir2 ...]"""
import json, re, sys, unicodedata
from difflib import SequenceMatcher
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from validar import claves_taxonomia, norm

ID = "2159410455"
def cargar(p):
    return [json.loads(l) for l in Path(p).read_text(encoding="utf8").splitlines() if l.strip()]

def evaluar(stem, filas, ref, texto, tax):
    citas_ok = sum(1 for f in filas if len(norm(f.get("cita",""))) >= 15 and
                   (norm(f["cita"])[:40] in texto or norm(f["cita"])[-40:] in texto))
    tax_ok = sum(1 for f in filas if all(f.get(c) in tax[c] for c in ("capitulo_icsara","componente","tipo_solicitud")))
    # cobertura: cada fila de referencia, ¿hay una fila con cita que se solape?
    def solapa(a, b):
        a, b = norm(a), norm(b)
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

stem = sys.argv[1]
tax = claves_taxonomia()
texto = norm((Path("data/text")/ID/(stem+".txt")).read_text(encoding="utf8"))
ref = cargar(Path("data/obs")/ID/(stem+".jsonl"))
print("referencia (Claude Sonnet, agente):", len(ref), "filas")
for d in sys.argv[2:]:
    print(f"{d:40s}", evaluar(stem, cargar(Path(d)/(stem+".jsonl")), ref, texto, tax))
