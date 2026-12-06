#!/usr/bin/env python3
"""Perfil de revisión por entidad (OAECA o PAC) a partir de salida/<conjunto>/observaciones.csv.

Para cada entidad:
  - estadísticas fijas (proyectos, componentes, gravedad, normas, obras, sectores);
  - checklist: inkling agrupa las `pregunta_chequeo` en ítems canónicos; la frecuencia de cada ítem
    (observaciones y proyectos) se calcula aquí con los ids de las filas, no la inventa el modelo.
Salida: catalogos/perfiles/general/<ENTIDAD>.json y catalogos/perfiles/general/<ENTIDAD>.md

Uso: python3 -m infrahack.perfiles [--conjunto consolidado] [--min-obs 15] [ENTIDAD ...]
"""
import argparse
import csv
import json
import re
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

from infrahack.extraer_api import cargar_env  # noqa: E402

PROMPT = """Eres analista de evaluación ambiental en Chile (SEIA). Recibes observaciones reales que la entidad
«{ent}» hizo en ICSARA de {np} proyectos distintos. Cada línea: id | sector | componente | gravedad | pregunta.

Agrupa las preguntas en ítems de un CHECKLIST DE REVISIÓN canónico para esa entidad: cada ítem es un problema
recurrente que la entidad detecta. Junta preguntas que piden esencialmente lo mismo aunque cambie la redacción.
Entre 10 y {max_items} ítems; los temas aislados de un solo proyecto van juntos en ítems más generales si calzan,
o en un ítem "otros" al final.

Responde SOLO un JSON (sin ```), con esta forma:
{{"items": [{{
  "titulo": "nombre corto del problema (≤ 8 palabras)",
  "componente": "clave principal de la taxonomía",
  "pregunta": "pregunta de revisión canónica, genérica, aplicable a un proyecto nuevo",
  "que_revisar": "qué debe contener el EIA/DIA para que la entidad NO observe esto (criterio concreto, 1-3 frases)",
  "senales_de_alerta": "qué patrones del documento gatillan la observación (1-2 frases)",
  "normas": "normas o guías típicas, separadas por ; (o vacío)",
  "gravedad_tipica": "alta|media|baja",
  "aplica_a": "tipos de proyecto/sectores u obras donde aparece (texto corto)",
  "ids": [lista de ids de las líneas agrupadas en este ítem]
}}]}}

Líneas:
{lineas}
"""


def norm_ent(e):
    return re.sub(r"[^A-Za-z0-9]+", "_", e).strip("_")


def stats(filas, proyectos):
    def top(campo, n=8, split=False):
        c = Counter()
        for f in filas:
            vals = re.split(r";\s*", f[campo]) if split else [f[campo]]
            c.update(v.strip() for v in vals if v.strip())
        return c.most_common(n)
    pids = {f["id_expediente"] for f in filas}
    return {
        "observaciones": len(filas),
        "proyectos_con_observaciones": len(pids),
        "proyectos_analizados": len(proyectos),
        "obs_por_proyecto": round(len(filas) / max(len(pids), 1), 1),
        "por_ronda": dict(sorted(Counter(f["ronda"] for f in filas).items())),
        "gravedad": dict(Counter(f["gravedad"] for f in filas)),
        "pct_reiteracion": round(100 * sum(f["reiteracion"] == "si" for f in filas) / max(len(filas), 1)),
        "componentes": top("componente"),
        "capitulos": top("capitulo_icsara", 6),
        "sectores": top("sector", 10),
        "normas": top("norma_citada", 12, split=True),
        "obras": top("elemento_proyecto", 12),
        "pas": top("pas", 8, split=True),
    }


TANDA = 150

FUSION = """Eres analista de evaluación ambiental en Chile. Estos son ítems de checklist de la entidad «{ent}»,
obtenidos agrupando sus observaciones por tandas; hay ítems repetidos o casi iguales entre tandas.
Fusiónalos en un checklist final de entre 12 y {max_items} ítems. Cada ítem final lista los números de los
ítems de entrada que absorbe (todos los de entrada deben quedar en algún ítem final).

Responde SOLO un JSON (sin ```):
{{"items": [{{"titulo": "...", "componente": "...", "pregunta": "...", "que_revisar": "...",
"senales_de_alerta": "...", "normas": "...", "gravedad_tipica": "alta|media|baja", "aplica_a": "...",
"de": [números de ítems de entrada]}}]}}

Ítems de entrada (número | n obs | componente | título | pregunta | aplica a):
{lineas}
"""


def pedir_json(prompt, max_tokens=80_000, intentos=3):
    from evaluador.llm import texto
    for k in range(intentos):
        txt = texto(prompt if k == 0 else f"{prompt}\n\n(Intento {k + 1}: responde SOLO JSON válido.)", max_tokens)
        try:
            return json.loads(txt[txt.find("{"): txt.rfind("}") + 1])
        except json.JSONDecodeError:
            if k == intentos - 1:
                raise


def agrupar(ent, filas, idx, max_items):
    """Agrupa las filas filas[idx] -> ítems con 'ids' globales."""
    lineas = "\n".join(f"{i} | {filas[i]['sector']} | {filas[i]['componente']} | {filas[i]['gravedad']} | "
                       f"{filas[i]['pregunta_chequeo']}" for i in idx)
    np_ = len({filas[i]["id_expediente"] for i in idx})
    items = pedir_json(PROMPT.format(ent=ent, np=np_, max_items=max_items, lineas=lineas))["items"]
    validos = set(idx)
    for it in items:
        it["ids"] = [int(i) for i in it.get("ids", []) if str(i).isdigit() and int(i) in validos]
    return items


GRUPO_FUSION = 120


def fusionar(ent, parciales, max_items):
    """Fusiona ítems parciales (con 'ids'); si son muchos, en dos niveles por grupos de GRUPO_FUSION."""
    if len(parciales) > GRUPO_FUSION * 1.5:
        grupos = [parciales[k:k + GRUPO_FUSION] for k in range(0, len(parciales), GRUPO_FUSION)]
        with ThreadPoolExecutor(4) as ex:
            parciales = [it for its in ex.map(lambda g: fusionar(ent, g, 30), grupos) for it in its]
        return fusionar(ent, parciales, max_items)
    lineas = "\n".join(f"{n} | {len(it['ids'])} | {it.get('componente', '')} | {it.get('titulo', '')} | "
                       f"{it.get('pregunta', '')} | {it.get('aplica_a', '')}" for n, it in enumerate(parciales))
    finales = pedir_json(FUSION.format(ent=ent, max_items=max_items, lineas=lineas))["items"]
    absorbidos = set()
    for it in finales:
        de = [int(n) for n in it.pop("de", []) if str(n).isdigit() and int(n) < len(parciales)]
        absorbidos.update(de)
        it["ids"] = sorted({i for n in de for i in parciales[n]["ids"]})
    for n, p in enumerate(parciales):  # lo que la fusión no ubicó queda como ítem propio
        if n not in absorbidos and p["ids"]:
            finales.append(p)
    return finales


def checklist(ent, filas, max_items):
    idx = [i for i, f in enumerate(filas) if f["pregunta_chequeo"].strip()]
    if len(idx) <= TANDA * 1.3:
        items = agrupar(ent, filas, idx, max_items)
    else:  # tandas en paralelo + fusión
        tandas = [idx[k:k + TANDA] for k in range(0, len(idx), TANDA)]
        with ThreadPoolExecutor(4) as ex:
            parciales = [it for its in ex.map(lambda t: agrupar(ent, filas, t, 20), tandas) for it in its]
        items = fusionar(ent, parciales, max_items)
    usados = set()
    for it in items:
        ids = [int(i) for i in it.pop("ids", []) if str(i).isdigit() and int(i) < len(filas)]
        usados.update(ids)
        it["observaciones"] = len(ids)
        it["proyectos"] = len({filas[i]["id_expediente"] for i in ids})
        it["sectores"] = sorted({filas[i]["sector"] for i in ids})
        ej = sorted(ids, key=lambda i: {"alta": 0, "media": 1, "baja": 2}.get(filas[i]["gravedad"], 3))[:3]
        it["ejemplos"] = [{"proyecto": filas[i]["proyecto"][:80], "sector": filas[i]["sector"],
                           "ronda": filas[i]["ronda"], "resumen": filas[i]["resumen"],
                           "cita": filas[i]["cita"][:240]} for i in ej]
    items.sort(key=lambda it: (-it["proyectos"], -it["observaciones"]))
    return items, round(100 * len(usados) / max(len(filas), 1))


def md(ent, st, items, cobertura):
    L = [f"# Perfil de revisión: {ent}", "",
         f"Basado en {st['observaciones']} observaciones en {st['proyectos_con_observaciones']} de "
         f"{st['proyectos_analizados']} proyectos analizados ({st['obs_por_proyecto']} por proyecto con observaciones). "
         f"Reiteraciones: {st['pct_reiteracion']} %. Gravedad: {st['gravedad']}. Por ronda: {st['por_ronda']}.", "",
         "**Componentes:** " + ", ".join(f"{k} ({v})" for k, v in st["componentes"]),
         "", "**Sectores:** " + ", ".join(f"{k} ({v})" for k, v in st["sectores"]),
         "", "**Normas y guías más citadas:** " + "; ".join(f"{k} ({v})" for k, v in st["normas"]),
         "", "**Obras que más mira:** " + ", ".join(f"{k} ({v})" for k, v in st["obras"]),
         "", f"## Checklist ({len(items)} ítems; cubren el {cobertura} % de las observaciones)", ""]
    for n, it in enumerate(items, 1):
        L += [f"### {n}. {it['titulo']}  ·  {it['proyectos']} proyectos, {it['observaciones']} obs., gravedad típica {it['gravedad_tipica']}",
              f"- **Pregunta:** {it['pregunta']}",
              f"- **Para no ser observado:** {it['que_revisar']}",
              f"- **Señales de alerta:** {it['senales_de_alerta']}",
              f"- **Normas:** {it.get('normas') or '—'}  ·  **Aplica a:** {it.get('aplica_a', '')}  ·  **Componente:** {it['componente']}"]
        for e in it["ejemplos"][:2]:
            L.append(f"  - _Ej. ({e['sector']}, R{e['ronda']}):_ {e['resumen']}")
        L.append("")
    return "\n".join(L)


def main():
    cargar_env()
    ap = argparse.ArgumentParser()
    ap.add_argument("--conjunto", default="consolidado")
    ap.add_argument("--salida", default="catalogos/perfiles/general")
    ap.add_argument("--min-obs", type=int, default=15)
    ap.add_argument("--max-items", type=int, default=30)
    ap.add_argument("--excluir", action="append", default=[], help="expediente a dejar fuera (validación sin fuga)")
    ap.add_argument("--por", choices=["entidad", "pas"], default="entidad",
                    help="pas = un perfil por artículo PAS (observaciones OAECA con ese PAS)")
    ap.add_argument("entidades", nargs="*")
    a = ap.parse_args()
    filas = list(csv.DictReader(open(ROOT / "salida" / a.conjunto / "observaciones.csv", encoding="utf8")))
    filas = [f for f in filas if f["id_expediente"] not in set(a.excluir)]
    proyectos = {f["id_expediente"] for f in filas}
    filas = [f for f in filas if not f["repetida"]]
    reglamento = {}
    if a.por == "pas":
        from infrahack.tablas import pas_lista
        cat = ROOT / "data" / "pas_catalogo.json"
        reglamento = {f"PAS {p['art']}": p for p in json.loads(cat.read_text(encoding="utf8"))["pas"]} if cat.exists() else {}
        filas = [dict(f, entidad=f"PAS {x}") for f in filas if f["tipo_actor"] == "OAECA" for x in pas_lista(f["pas"])]
    for f in filas:
        if a.por == "entidad":
            f["entidad"] = f["organismo_norm"] if f["tipo_actor"] == "OAECA" else "PAC"
    cnt = Counter(f["entidad"] for f in filas)
    ents = a.entidades or [e for e, n in cnt.most_common() if n >= a.min_obs]
    out = ROOT / a.salida
    out.mkdir(parents=True, exist_ok=True)

    def hacer(ent):
        try:
            return _hacer(ent)
        except Exception as e:  # noqa: BLE001
            return ent, -1, 0, f"ERROR {e}"

    def _hacer(ent):
        fs = [f for f in filas if f["entidad"] == ent]
        st = stats(fs, proyectos)
        items, cob = checklist(ent, fs, a.max_items)
        reg = reglamento.get(ent)
        extra = {"reglamento": {k: reg[k] for k in ("art", "nombre", "tipo", "organismo", "norma_origen",
                                                     "requisitos_otorgamiento", "contenidos_tecnicos_formales",
                                                     "tramite_post_rca", "plazo_real_ref")}} if reg else {}
        (out / f"{norm_ent(ent)}.json").write_text(json.dumps(
            {"entidad": ent, "estadisticas": st, "cobertura_pct": cob, "checklist": items, **extra},
            ensure_ascii=False, indent=1), encoding="utf8")
        texto = md(ent, st, items, cob)
        if reg:
            texto = texto.replace("\n\n", f"\n\n**Reglamento (D.S. 40, art. {reg['art']}, {reg['tipo']}):** {reg['nombre']} "
                                  f"Otorga: {reg['organismo']}. Requisito: {reg['requisitos_otorgamiento']}\n\n"
                                  f"**Contenidos técnicos y formales exigidos:** {reg['contenidos_tecnicos_formales'][:3000]}\n\n"
                                  f"**Después de la RCA:** {reg.get('tramite_post_rca') or '—'} "
                                  f"(plazo de referencia: {reg.get('plazo_real_ref') or 'sin dato'})\n\n", 1)
        (out / f"{norm_ent(ent)}.md").write_text(texto, encoding="utf8")
        return ent, len(fs), len(items), cob

    fallos = []
    with ThreadPoolExecutor(2) as ex:
        for ent, n, k, cob in ex.map(hacer, ents):
            if n < 0:
                fallos.append(ent)
            print(f"  {ent:28s} {n:5d} obs -> {k:2d} ítems (cobertura {cob} %)", flush=True)

    if fallos:
        sys.exit("Falló la generación de perfiles: " + ", ".join(fallos))


if __name__ == "__main__":
    main()
