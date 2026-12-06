"""Paso 0: de observaciones reales de otros proyectos a reglas chequeables (LLM propone, código filtra).

Sin fuga: ``--excluir`` saca el expediente evaluado de las observaciones de entrada y de los precedentes.
Una regla queda solo si:
- valida contra el esquema (tipo, comparador, umbral);
- sus precedentes son filas reales (ids que existen en la entrada);
- los precedentes vienen de al menos ``--min-proyectos`` proyectos distintos (o la regla cita una norma).

Uso:
  python3 -m evaluador.reglas SAG --excluir 2149563100 --salida reglas/cardenilla
"""
from __future__ import annotations

import argparse
import csv
import json
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from .esquemas import EsquemaInvalido, Regla, slug
from .llm import USO, pedir_json

ROOT = Path(__file__).resolve().parent.parent
OBS_CSV = ROOT / "salida" / "consolidado" / "observaciones.csv"
TANDA = 120

PROMPT = """Eres ingeniero de cumplimiento ambiental (SEIA, Chile). Recibes observaciones reales que «{ent}» hizo en
la primera ronda (ICSARA) de {np} proyectos. Cada línea: id | sector | capítulo | componente | pregunta de chequeo | resumen.

Tu tarea: proponer REGLAS que un programa pueda chequear sobre los datos extraídos del EIA de un proyecto NUEVO, de modo
que el programa reproduzca estas observaciones. Tú NO decides si un proyecto cumple: defines qué dato hay que extraer y
cómo se compara. Tipos:
- "contenido": el EIA debe traer algo concreto (p. ej. KMZ o shapefile de los puntos de muestreo de fauna con metadatos;
  coordenadas UTM por obra; plan de cierre de una obra; formulario de un PAS). atributo = presencia de ese algo (booleano).
- "cuantitativa": hay un umbral numérico (distancia, caudal, nivel de ruido, número de campañas, superficie). Da
  comparador (>=, >, <=, <, ==) y valor numérico. Si el umbral es un compromiso que el mismo EIA declara en otra parte
  (p. ej. una franja de protección), usa valor "@<atributo_del_compromiso>".
- "consistencia": un mismo dato (superficie, caudal, número de obras, coordenadas) debe coincidir entre capítulos, anexos
  y capas. atributo = ese dato (numérico o texto); el programa compara todas sus apariciones.
- "criterio": juicio del revisor que no se puede medir (p. ej. "no genera daño"). No se chequea: queda como pregunta.
Prefiere contenido, cuantitativa y consistencia; usa criterio solo cuando de verdad no hay dato verificable.
Cada regla debe estar respaldada por al menos una línea (ids en "precedentes"). No inventes umbrales: solo los que estén
en las observaciones o en una norma que citen.

atributo: nombre en snake_case de un DATO del EIA, concreto (p. ej. "kmz_puntos_muestreo_fauna_con_metadatos",
"campanas_fauna_estacionales_numero", "superficie_corta_bosque_nativo_ha"). aplica_si: atributo booleano opcional que
dice si la regla aplica (p. ej. "proyecto_interviene_vegetacion_nativa").

Responde SOLO JSON (sin ```):
{{"reglas": [{{"tipo": "...", "atributo": "...", "sujeto": "a qué obra/componente se aplica", "comparador": "",
"valor": null, "unidad": "", "aplica_si": "", "pregunta": "pregunta de chequeo concreta",
"capitulo_icsara": "clave de taxonomía", "componente": "clave de taxonomía", "gravedad": "alta|media|baja",
"fuente": ["norma o guía citada, si hay"], "linea_base": false, "precedentes": [ids]}}]}}
Entre 8 y 25 reglas para esta tanda.

Líneas:
{lineas}
"""

FUSION = """Estas reglas de «{ent}» se propusieron por tandas y hay repetidas o casi iguales (mismo dato a extraer y
misma comparación). Fusiónalas en un conjunto final de entre 15 y {max_reglas} reglas, sin perder reglas distintas.
Para cada regla final indica en "de" los números de las reglas de entrada que absorbe (todas deben quedar en alguna).
Conserva el esquema (tipo, atributo, sujeto, comparador, valor, unidad, aplica_si, pregunta, capitulo_icsara,
componente, gravedad, fuente, linea_base). Responde SOLO JSON: {{"reglas": [{{..., "de": [números]}}]}}

Reglas de entrada (número | tipo | atributo | comparador valor unidad | aplica_si | pregunta):
{lineas}
"""


def id_fila(f: dict[str, str]) -> str:
    return f"{f['id_expediente']}:{f['archivo']}:{f['num_obs']}"


def cargar_obs(ent: str, excluir: set[str], rondas: set[str], sector: str | None) -> list[dict[str, str]]:
    with open(OBS_CSV, encoding="utf8") as fh:
        filas = [f for f in csv.DictReader(fh)
                 if f["organismo_norm"] == ent and f["id_expediente"] not in excluir and f["ronda"] in rondas
                 and f.get("repetida", "") != "si" and f["pregunta_chequeo"].strip()]
    if sector:
        filas = [f for f in filas if f["sector"] == sector]
    vistos: set[str] = set()
    out = []
    for f in filas:  # id único
        k = id_fila(f)
        if k not in vistos:
            vistos.add(k)
            out.append(f)
    return out


def proponer(ent: str, filas: list[dict[str, str]]) -> list[dict[str, Any]]:
    lineas = "\n".join(f"{id_fila(f)} | {f['sector']} | {f['capitulo_icsara']} | {f['componente']} | "
                       f"{f['pregunta_chequeo']} | {f['resumen'][:200]}" for f in filas)
    np_ = len({f["id_expediente"] for f in filas})
    return list(pedir_json(PROMPT.format(ent=ent, np=np_, lineas=lineas), 60_000).get("reglas", []))


def fusionar(ent: str, parciales: list[dict[str, Any]], max_reglas: int) -> list[dict[str, Any]]:
    if len(parciales) <= max_reglas:
        return parciales
    lineas = "\n".join(f"{n} | {r.get('tipo')} | {r.get('atributo')} | {r.get('comparador', '')} {r.get('valor', '')} "
                       f"{r.get('unidad', '')} | {r.get('aplica_si', '')} | {r.get('pregunta', '')}"
                       for n, r in enumerate(parciales))
    finales = list(pedir_json(FUSION.format(ent=ent, max_reglas=max_reglas, lineas=lineas), 60_000).get("reglas", []))
    absorbidas: set[int] = set()
    for r in finales:
        de = [int(n) for n in r.pop("de", []) if str(n).isdigit() and int(n) < len(parciales)]
        absorbidas.update(de)
        r["precedentes"] = sorted({p for n in de for p in parciales[n].get("precedentes", [])})
    # Lo que la fusión no ubicó queda como regla propia (no se pierde nada en silencio).
    finales += [p for n, p in enumerate(parciales) if n not in absorbidas]
    return finales


def validar(ent: str, crudas: list[dict[str, Any]], filas: list[dict[str, str]], excluir: set[str],
            min_proyectos: int) -> tuple[list[Regla], Counter[str]]:
    por_id = {id_fila(f): f for f in filas}
    motivos: Counter[str] = Counter()
    vistas: dict[tuple[str, str, str, str], Regla] = {}
    for c in crudas:
        prec = [str(p) for p in c.get("precedentes", []) if str(p) in por_id]
        if any(str(p).split(":")[0] in excluir for p in c.get("precedentes", [])):
            motivos["precedente del expediente excluido (descartado el precedente)"] += 1
        proyectos = {p.split(":")[0] for p in prec}
        if not prec:
            motivos["sin precedentes reales"] += 1
            continue
        if len(proyectos) < min_proyectos and not c.get("fuente"):
            motivos[f"menos de {min_proyectos} proyectos y sin norma"] += 1
            continue
        try:
            r = Regla.desde_dict({**c, "id": "tmp", "servicio": ent, "precedentes": sorted(prec), "origen": "llm"})
        except EsquemaInvalido as e:
            motivos[f"esquema: {e}"] += 1
            continue
        clave = (r.tipo, r.atributo, r.comparador, str(r.valor))
        if clave in vistas:  # duplicada exacta: junta precedentes
            vistas[clave].precedentes = sorted(set(vistas[clave].precedentes) | set(r.precedentes))
            motivos["duplicada (fusionada)"] += 1
            continue
        vistas[clave] = r
    reglas = sorted(vistas.values(), key=lambda r: (-len({p.split(":")[0] for p in r.precedentes}),
                                                    -len(r.precedentes), r.atributo))
    pref = slug(ent).upper()
    for n, r in enumerate(reglas, 1):
        r.id = f"{pref}-{n:02d}"
    return reglas, motivos


def generar(ent: str, excluir: set[str], salida: Path, rondas: set[str], sector: str | None,
            min_proyectos: int = 2, max_reglas: int = 40) -> list[Regla]:
    filas = cargar_obs(ent, excluir, rondas, sector)
    if not filas:
        raise SystemExit(f"sin observaciones de {ent}")
    tandas = [filas[k:k + TANDA] for k in range(0, len(filas), TANDA)]
    print(f"{ent}: {len(filas)} observaciones de {len({f['id_expediente'] for f in filas})} proyectos, "
          f"{len(tandas)} tandas", flush=True)
    with ThreadPoolExecutor(6) as ex:
        parciales = [r for rs in ex.map(lambda t: proponer(ent, t), tandas) for r in rs]
    crudas = fusionar(ent, parciales, max_reglas)
    reglas, motivos = validar(ent, crudas, filas, excluir, min_proyectos)
    salida.mkdir(parents=True, exist_ok=True)
    doc = {"entidad": ent, "excluidos": sorted(excluir), "rondas": sorted(rondas), "sector": sector,
           "observaciones_entrada": len(filas), "propuestas": len(parciales), "tras_fusion": len(crudas),
           "aceptadas": len(reglas), "descartes": dict(motivos), "reglas": [r.a_dict() for r in reglas]}
    (salida / f"{slug(ent).upper()}.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf8")
    print(f"  {len(parciales)} propuestas -> {len(crudas)} tras fusión -> {len(reglas)} aceptadas; "
          f"descartes {dict(motivos)}", flush=True)
    return reglas


def cargar(ruta: Path) -> list[Regla]:
    d = json.loads(ruta.read_text(encoding="utf8"))
    return [Regla.desde_dict(r) for r in d["reglas"]]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("entidad")
    ap.add_argument("--excluir", action="append", default=[], help="expediente evaluado (sin fuga)")
    ap.add_argument("--salida", required=True)
    ap.add_argument("--rondas", default="1")
    ap.add_argument("--sector")
    ap.add_argument("--min-proyectos", type=int, default=2)
    ap.add_argument("--max-reglas", type=int, default=40)
    a = ap.parse_args()
    generar(a.entidad, set(a.excluir), Path(a.salida), set(a.rondas.split(",")), a.sector, a.min_proyectos,
            a.max_reglas)
    print(f"uso LLM: {USO}", file=sys.stderr)


if __name__ == "__main__":
    main()
