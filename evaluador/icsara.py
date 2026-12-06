"""ICSARA simulado: el código decide qué va (falla y falta_dato), deduplica y ordena; el LLM solo redacta.

Salida en el formato de ``prueba/*/sim/*.jsonl`` para reutilizar el juez del contraste.
"""
from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any

from .chequear import orden_gravedad
from .esquemas import Regla, Resultado
from .llm import pedir_json

ROOT = Path(__file__).resolve().parent.parent
OBS_CSV = ROOT / "salida" / "consolidado" / "observaciones.csv"
LOTE = 25

PROMPT = """Redactas observaciones de un ICSARA (SEIA, Chile) en el estilo de oficio de «{ent}». Un programa ya decidió
QUÉ se observa; tú solo redactas. No agregues observaciones, no cambies el sentido, no inventes datos del proyecto:
usa solo lo que viene en cada ítem (pregunta de la regla, resultado del chequeo, evidencia y un precedente real).
Cada observación: 1 a 4 frases, empieza con "Se solicita al titular ...", cita el capítulo, anexo o página de la
evidencia cuando exista.

Ítems:
{items}

Responde SOLO JSON: {{"observaciones": [{{"n": número del ítem, "observacion": "texto"}}]}}"""


def precedentes_texto(ids: list[str], maximo: int = 1) -> list[str]:
    if not ids:
        return []
    buscados = set(ids[:20])
    out = []
    with open(OBS_CSV, encoding="utf8") as fh:
        for f in csv.DictReader(fh):
            if f"{f['id_expediente']}:{f['archivo']}:{f['num_obs']}" in buscados:
                out.append(f"{f['organismo_norm']} en «{f['proyecto'][:60]}»: {f['cita'][:300]}")
                if len(out) >= maximo:
                    break
    return out


def tipo_obs(regla: Regla, res: Resultado) -> str:
    if res.estado == "falta_dato" or (regla.tipo == "contenido" and res.valor is None):
        return "omision"
    return {"consistencia": "inconsistencia", "cuantitativa": "insuficiencia"}.get(regla.tipo, "omision")


def evidencia(res: Resultado, docs: str) -> str:
    if res.fuentes:
        return " · ".join(f"«{f.cita[:200]}» ({f.doc}, p. {f.pagina})" for f in res.fuentes[:3])
    dato = res.detalle.replace("no se encontró ", "").replace("_", " ")
    return f"no se encontró en el EIA: {dato} (revisados: {docs})"


def seleccionar(reglas: list[Regla], resultados: list[Resultado], con_juicio: bool = False) -> list[Resultado]:
    por_id = {r.id: r for r in reglas}
    estados = {"falla", "falta_dato"} | ({"requiere_juicio"} if con_juicio else set())
    elegidos: dict[str, Resultado] = {}
    for res in sorted((x for x in resultados if x.estado in estados), key=orden_gravedad(por_id)):
        clave = por_id[res.regla].atributo  # dos reglas sobre el mismo dato -> una observación (la más grave)
        elegidos.setdefault(clave, res)
    return sorted(elegidos.values(), key=orden_gravedad(por_id))


def redactar(ent: str, reglas: list[Regla], elegidos: list[Resultado], docs: str, grupo: str,
             con_llm: bool = True) -> list[dict[str, Any]]:
    por_id = {r.id: r for r in reglas}
    filas: list[dict[str, Any]] = []
    for n, res in enumerate(elegidos, 1):
        r = por_id[res.regla]
        filas.append({
            "grupo": grupo, "n": str(n), "capitulo_icsara": r.capitulo_icsara, "componente": r.componente,
            "item_perfil": r.id, "gravedad": r.gravedad, "tipo": tipo_obs(r, res),
            "observacion": f"Se solicita al titular {r.pregunta[0].lower() + r.pregunta[1:] if r.pregunta else ''}",
            "evidencia": evidencia(res, docs), "confianza": "alta" if res.estado == "falla" else "media",
            "regla": r.id, "estado": res.estado, "s": None if res.s is None else round(res.s, 4),
            "valor": res.valor, "umbral": res.umbral, "precedentes": r.precedentes[:5],
        })
    for k in range(0, len(filas) if con_llm else 0, LOTE):
        lote = filas[k:k + LOTE]
        items = "\n\n".join(
            f"Ítem {f['n']} [{f['estado']}, {f['tipo']}]: regla {f['regla']}: {por_id[f['regla']].pregunta}\n"
            f"  Resultado: {next(x.detalle for x in elegidos if x.regla == f['regla'])}\n"
            f"  Evidencia: {f['evidencia']}\n"
            f"  Precedente: {' | '.join(precedentes_texto(por_id[f['regla']].precedentes)) or '—'}"
            for f in lote)
        res = pedir_json(PROMPT.format(ent=ent, items=items), 20_000)
        textos = {str(o.get("n")): str(o.get("observacion", "")) for o in (res.get("observaciones", []) if res else [])}
        for f in lote:
            if textos.get(f["n"], "").strip():
                f["observacion"] = textos[f["n"]].strip()
    return filas


def escribir(filas: list[dict[str, Any]], ruta: Path) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text("".join(json.dumps(f, ensure_ascii=False) + "\n" for f in filas), encoding="utf8")
    md = [f"# ICSARA simulado ({len(filas)} observaciones)", ""]
    for f in filas:
        md += [f"**{f['n']}. [{f['regla']} · {f['estado']} · s={f['s']} · {f['gravedad']}]** "
               f"({f['capitulo_icsara']} / {f['componente']}) {f['observacion']}", f"  - Evidencia: {f['evidencia']}", ""]
    ruta.with_suffix(".md").write_text("\n".join(md), encoding="utf8")
