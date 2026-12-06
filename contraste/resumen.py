"""Calcula las métricas del contraste a partir del juicio a ciegas (evaluacion.json) y las salidas de cada método.

Las cuentas las hace este programa, no el juez: cobertura ponderada (C + 0,5·P)/N, precisión útil,
y citas verificables (la evidencia citada aparece literal en el EIA).

Uso:
  python3 -m contraste.resumen [caso ...]   -> prueba/contraste/resumen.md y resumen.json
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from infrahack.validar import norm  # noqa: E402

DIR = ROOT / "prueba" / "contraste"
UTILES = ("acierto_r1", "anticipa_r2", "valida_no_levantada")
CLASES = (*UTILES, "fuera_de_competencia", "dudosa")


def citas(evidencia: str) -> list[str]:
    return [c for c in re.findall(r"[«\"“]([^»\"”]{25,})[»\"”]", evidencia or "")]


def texto_eia(caso: dict[str, Any]) -> str:
    partes = []
    for d in caso["eia"]:
        p = ROOT / d
        for f in sorted(p.glob("*.txt")) if p.is_dir() else [p]:
            partes.append(norm(f.read_text(encoding="utf8", errors="replace")))
    return "\n".join(partes)


def metricas_caso(nombre: str) -> dict[str, Any]:
    d = DIR / nombre
    caso = json.loads((d / "caso.json").read_text(encoding="utf8"))
    clave = json.loads((d / "clave.json").read_text(encoding="utf8"))
    ev_path = d / "evaluacion.json"
    ev = json.loads(ev_path.read_text(encoding="utf8")) if ev_path.exists() else None
    eia = texto_eia(caso)
    n_real = caso["n_real_r1"]
    out: dict[str, Any] = {"caso": nombre, "proyecto": caso["proyecto"], "n_real_r1": n_real, "metodos": {}}
    for letra, info in sorted(clave.items()):
        filas = [json.loads(l) for l in (d / "metodos" / f"{letra}.jsonl").read_text(encoding="utf8").splitlines() if l.strip()]
        cs = [c for f in filas for c in citas(f.get("evidencia", ""))]
        lit = sum(1 for c in map(norm, cs) if c and c in eia)
        m: dict[str, Any] = {"letra": letra, "observaciones": len(filas), "citas": len(cs),
                             "citas_literales": lit, "pct_citas_literales": round(100 * lit / len(cs), 1) if cs else None}
        if ev:
            cob = Counter(str(r.get(letra, "no")).strip().lower() for r in ev["R"])
            clases = Counter(v for k, v in ev["clasificacion"].items() if re.fullmatch(fr"{letra}\d+", k))
            n = len(filas)
            m.update({
                "completas": cob["completa"], "parciales": cob["parcial"], "no": n_real - cob["completa"] - cob["parcial"],
                "cobertura_ponderada": round((cob["completa"] + 0.5 * cob["parcial"]) / n_real, 3) if n_real else None,
                "clases": {c: clases[c] for c in CLASES}, "sin_clasificar": n - sum(clases.values()),
                "precision_util": round(sum(clases[c] for c in UTILES) / n, 3) if n else None,
            })
        out["metodos"][info["metodo"]] = m
    return out


def md(res: list[dict[str, Any]]) -> str:
    L = ["# Contraste: reglas deterministas frente a revisor LLM", "",
         "Juicio a ciegas (el juez ve A/B/C); las métricas las calcula `contraste/resumen.py`. "
         "Cobertura ponderada = (completas + 0,5·parciales)/N reales de la ronda 1. "
         "Precisión útil = (acierto_r1 + anticipa_r2 + valida_no_levantada)/observaciones del método. "
         "Citas literales = citas completas presentes en el EIA al normalizar acentos, puntuación y espacios.", ""]
    for r in res:
        L += [f"## {r['proyecto']} ({r['caso']}, N = {r['n_real_r1']} observaciones reales)", "",
              "| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |",
              "|---|---|---|---|---|---|---|---|"]
        for nombre, m in sorted(r["metodos"].items()):
            L.append(f"| {nombre} ({m['letra']}) | {m['observaciones']} | {m.get('completas', '—')} | {m.get('parciales', '—')} | "
                     f"{m.get('no', '—')} | {m.get('cobertura_ponderada', '—')} | {m.get('precision_util', '—')} | "
                     f"{m['citas_literales']}/{m['citas']} ({m['pct_citas_literales']} %) |")
        L.append("")
    return "\n".join(L)


def main() -> None:
    nombres = sys.argv[1:] or sorted(p.name for p in DIR.iterdir() if (p / "clave.json").exists())
    res = [metricas_caso(n) for n in nombres]
    (DIR / "resumen.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf8")
    (DIR / "resumen.md").write_text(md(res), encoding="utf8")
    print(md(res))


if __name__ == "__main__":
    main()
