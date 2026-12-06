"""Comparación a ciegas: el oficio simulado de cada organismo contra lo que ese organismo observó de verdad.

Solo para proyectos creados por id del SEIA en modo a ciegas; se ejecuta cuando la corrida terminó. Las observaciones
reales salen de salida/consolidado/observaciones.csv (ronda 1 = referencia; rondas 2 y 3 = lo que se pidió después).
Mismas métricas que prompts/juez.md (rama revisor-entidades):
- cobertura ponderada = (completas + 0,5 parciales) / observaciones reales de ronda 1;
- precisión útil = (acierto_r1 + anticipa_posterior + valida_no_levantada) / observaciones simuladas.
"""
import csv
import json
from pathlib import Path

from evaluador import llm

from .seleccion import OBSERVACIONES

UTILES = ("acierto_r1", "anticipa_posterior", "valida_no_levantada")

PROMPT = """Eres juez de una simulación. Simulamos el pronunciamiento de {ent} (ronda 1) sobre el EIA «{proyecto}» y debes
compararlo con lo que {ent} REALMENTE observó. Sé estricto y honesto: si una coincidencia es débil, márcala parcial o no.

OBSERVACIONES REALES DE RONDA 1 (verdad de referencia):
{reales}

OBSERVACIONES REALES DE RONDAS POSTERIORES (2 y 3):
{posteriores}

OBSERVACIONES SIMULADAS:
{simuladas}

Tareas:
1. Para cada R: "completa" (mismo problema y misma solicitud), "parcial" (mismo componente, problema relacionado) o "no";
   con los ids C que la cubren.
2. Para cada C: "acierto_r1", "anticipa_posterior" (se pidió en ronda 2 o 3), "valida_no_levantada" (problema real y
   verificable de competencia de {ent} que no se pidió), "fuera_de_competencia" o "dudosa".
Responde SOLO JSON: {{"reales": [{{"id": "R1", "cobertura": "completa|parcial|no", "por": ["C3"], "nota": "..."}}],
"simuladas": [{{"id": "C1", "clase": "acierto_r1|anticipa_posterior|valida_no_levantada|fuera_de_competencia|dudosa",
"nota": "..."}}]}}"""


def reales(seia_id: str, entidad: str, ruta: Path | None = None) -> tuple[list[dict], list[dict]]:
    with open(ruta or OBSERVACIONES, encoding="utf8") as fh:
        filas = [r for r in csv.DictReader(fh) if r["id_expediente"] == seia_id and r["organismo_norm"] == entidad
                 and r["tipo_actor"] == "OAECA" and not r.get("repetida")]
    return [r for r in filas if r["ronda"] == "1"], [r for r in filas if r["ronda"] in ("2", "3")]


def metricas(juicio: dict, n_real: int, n_sim: int) -> dict:
    cob = [r.get("cobertura") for r in juicio.get("reales", [])]
    clases = [c.get("clase") for c in juicio.get("simuladas", [])]
    completas, parciales = cob.count("completa"), cob.count("parcial")
    return {"n_real": n_real, "n_sim": n_sim, "completas": completas, "parciales": parciales,
            "no": n_real - completas - parciales,
            "cobertura_ponderada": round(100 * (completas + 0.5 * parciales) / n_real, 1) if n_real else None,
            "precision_util": round(100 * sum(c in UTILES for c in clases) / n_sim, 1) if n_sim else None,
            "clases": {k: clases.count(k) for k in sorted(set(clases))}}


def evaluar(carpeta: Path, proyecto: dict, ruta: Path | None = None, nombre: str = "evaluacion") -> dict:
    """carpeta: la de la corrida. Escribe <nombre>/<ENT>.json y <nombre>/resumen.json (otro juez, otra carpeta)."""
    salida = carpeta / nombre
    salida.mkdir(exist_ok=True)
    resumen = {}
    for oficio in sorted((carpeta / "organismos").glob("*/oficio.jsonl")):
        sims = [json.loads(linea) for linea in oficio.read_text(encoding="utf8").splitlines() if linea.strip()]
        entidad = sims[0]["entidad"] if sims else oficio.parent.name
        r1, post = reales(proyecto["seia_id"], entidad, ruta)
        if not r1:
            resumen[entidad] = {"n_real": 0, "n_sim": len(sims), "nota": "el organismo no observó en ronda 1"}
            continue
        texto_r = "\n".join(f"R{i}. [{r['capitulo_icsara']}/{r['componente']}] {r['resumen']}" for i, r in enumerate(r1, 1))
        texto_p = "\n".join(f"P{i}. (ronda {r['ronda']}) {r['resumen']}" for i, r in enumerate(post, 1)) or "(ninguna)"
        texto_c = "\n".join(f"C{i}. [{o['capitulo_icsara']}/{o['componente']}] {o['observacion']}" for i, o in enumerate(sims, 1))
        juicio = llm.pedir_json(PROMPT.format(ent=entidad, proyecto=proyecto.get("nombre", ""), reales=texto_r,
                                              posteriores=texto_p, simuladas=texto_c), 40_000)
        m = metricas(juicio if isinstance(juicio, dict) else {}, len(r1), len(sims))
        (salida / f"{entidad.replace(' ', '_')}.json").write_text(json.dumps({"metricas": m, "juicio": juicio}, ensure_ascii=False,
                                                                             indent=1), encoding="utf8")
        resumen[entidad] = m
    (salida / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf8")
    return resumen
