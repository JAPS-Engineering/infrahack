"""PAC: cada observación ciudadana se clasifica por tema y regla afectada (LLM); el código valida y mide cobertura.

Salida: qué parte de la PAC cae en reglas chequeables (contenido, cuantitativa, consistencia), cuál solo en
criterio y cuál en ninguna regla (punto ciego del evaluador). La exigencia de que cada observación tenga una
respuesta enlazada a evidencia en la Adenda Ciudadana queda indicada por observación como «pendiente de enlace».

Uso:
  python3 -m evaluador.pac 2161730166 --reglas reglas/penco/CONAF.json reglas/penco/DGA.json --salida salida/metodo/penco_pac
"""
from __future__ import annotations

import argparse
import json
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from .esquemas import Regla
from .llm import USO, pedir_json
from .reglas import cargar as cargar_reglas

ROOT = Path(__file__).resolve().parent.parent
LOTE = 80

PROMPT = """Clasificas observaciones ciudadanas (PAC) de un EIA del SEIA (Chile). Para cada una, indica la regla del
evaluador a la que corresponde (id de la lista) o "ninguna" si no calza con ninguna, y el componente ambiental
(clave corta). No juzgas si la inquietud es válida.

Reglas del evaluador (id | servicio | tipo | qué chequea):
{reglas}

Observaciones (id | resumen):
{obs}

Responde SOLO JSON: {{"clasificacion": [{{"id": "...", "regla": "id o ninguna", "componente": "..."}}]}}"""


def cargar_pac(id_exp: str, ronda: str = "1") -> list[dict[str, Any]]:
    filas = []
    for p in sorted((ROOT / "data" / "obs" / id_exp).glob(f"r{ronda}_PAC_*.jsonl")):
        for n, l in enumerate(p.read_text(encoding="utf8").splitlines(), 1):
            if l.strip():
                f = json.loads(l)
                f["_id"] = f"{p.stem}:{f.get('num_obs') or n}"
                filas.append(f)
    return filas


def clasificar(pac: list[dict[str, Any]], reglas: list[Regla]) -> list[dict[str, Any]]:
    lista = "\n".join(f"{r.id} | {r.servicio} | {r.tipo} | {r.pregunta or r.atributo}" for r in reglas)
    ids = {r.id for r in reglas}

    def lote(k: int) -> list[dict[str, Any]]:
        parte = pac[k:k + LOTE]
        obs = "\n".join(f"{f['_id']} | {(f.get('resumen') or f.get('cita', ''))[:240]}" for f in parte)
        res = pedir_json(PROMPT.format(reglas=lista, obs=obs), 12_000)
        por_id = {str(c.get("id")): c for c in (res.get("clasificacion", []) if isinstance(res, dict) else [])}
        out = []
        for f in parte:
            c = por_id.get(f["_id"], {})
            regla = str(c.get("regla", "ninguna"))
            out.append({"id": f["_id"], "observante": f.get("observante", ""), "resumen": f.get("resumen", ""),
                        "componente": str(c.get("componente", f.get("componente", ""))),
                        "regla": regla if regla in ids else "ninguna", "respuesta_adenda": "pendiente de enlace"})
        return out

    with ThreadPoolExecutor(6) as ex:
        return [x for xs in ex.map(lote, range(0, len(pac), LOTE)) for x in xs]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("id_exp")
    ap.add_argument("--reglas", nargs="+", required=True)
    ap.add_argument("--salida", required=True)
    a = ap.parse_args()
    reglas = [r for p in a.reglas for r in cargar_reglas(Path(p))]
    tipo = {r.id: r.tipo for r in reglas}
    pac = cargar_pac(a.id_exp)
    cl = clasificar(pac, reglas)
    cuenta = Counter("ninguna" if c["regla"] == "ninguna" else
                     ("criterio" if tipo[c["regla"]] == "criterio" else "chequeable") for c in cl)
    sin_regla = Counter(c["componente"] for c in cl if c["regla"] == "ninguna").most_common(10)
    out = Path(a.salida)
    out.mkdir(parents=True, exist_ok=True)
    (out / "pac.jsonl").write_text("".join(json.dumps(c, ensure_ascii=False) + "\n" for c in cl), encoding="utf8")
    res = {"observaciones": len(cl), "por_cobertura": dict(cuenta), "componentes_sin_regla": sin_regla,
           "reglas_mas_citadas": Counter(c["regla"] for c in cl if c["regla"] != "ninguna").most_common(10)}
    (out / "resumen.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps(res, ensure_ascii=False, indent=1), f"\nuso LLM: {USO}")


if __name__ == "__main__":
    main()
