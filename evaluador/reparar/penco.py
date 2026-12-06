"""Reparación automática en Penco (EIA 2161730166) sobre la geometría real del expediente.

Datos reales: obras del EIA (Anexo 1-2, KMZ Proyecto DMEAPCTR), rodales de bosque de preservación (Anexo 3B-17,
Uso_Suelo-Plantas), red hídrica de referencia, cuencas y atraviesos declarados en la Adenda (Anexo D, KML OOHH).
Supuestos (marcados): q = 6,99 m³/s/km² (del documento del equipo) y v_adm = 4,0 m/s (ilustrativo).

Ciclo por obra: chequear TODAS las reglas -> grafo (qué se puede mover, qué está fijo) -> Morris -> búsqueda del
cambio mínimo -> volver a chequear todo; si falla otra regla, estrategias del consultor (LLM las formaliza, el código
las prueba); si nada es factible: «requiere decisión del diseñador».

Uso:
  python3 -m evaluador.reparar.penco [--obras O0042 O0041] [--sin-llm]
"""
from __future__ import annotations

import argparse
import glob
import json
import time
from pathlib import Path
from typing import Any

import numpy as np
from pyproj import Transformer
from shapely.geometry import mapping
from shapely.geometry.base import BaseGeometry
from shapely.ops import transform, unary_union

from ..hidraulica import cajon
from . import estrategias, grafo
from .busqueda import buscar, distancia
from .geo import Elemento, capas_penco, leer_kml
from .modelo import Diseno
from .sensibilidad import morris

ROOT = Path(__file__).resolve().parents[2]
EIA = ROOT / "data" / "eia" / "2161730166" / "eia" / "capas"
ADENDA = ROOT / "data" / "eia" / "2161730166" / "adenda" / "capas"
SALIDA = ROOT / "salida" / "metodo" / "penco_reparacion"
FIJAS = ("Sin Intervención", "Ruta 152")
NO_TOPO = ("Envolvente", "general", "Detalle", "Postes", "LTE", "Oleoducto", "Acopio")
Q_ESPECIFICO = 6.99  # m3/s/km2 (documento del equipo, cuenca del EIA)
V_ADM = 4.0  # m/s (ilustrativo)


def _kml(nombre: str) -> list[Elemento]:
    rutas = glob.glob(str(ADENDA / f"*{nombre}*"))
    return leer_kml(Path(rutas[0])) if rutas else []


def contexto() -> dict[str, Any]:
    obras, bosque = capas_penco(EIA)
    red = _kml("Red Hídrica de Referencia.kml")
    cuencas = [unary_union([e.geom for e in _kml(f"Cuenca {i}.kml")]) for i in range(1, 7)]
    return {"obras": obras, "bosque": bosque, "B": unary_union([b.geom for b in bosque]),
            "red": unary_union([e.geom for e in red]) if red else None, "n_red": len(red),
            "cuencas": [c for c in cuencas if not c.is_empty],
            "atraviesos_adenda": _kml("Obras de atravieso.kml"), "caminos_adenda": _kml("KML__Caminos proyecto.kml")}


def es_fija(o: Elemento) -> bool:
    return any(f in o.nombre or f in o.capa for f in FIJAS)


def candidatas(ctx: dict[str, Any], umbral: float = 30.0) -> list[Elemento]:
    return [o for o in ctx["obras"] if o.geom.geom_type == "Polygon" and "Detalle" not in o.capa
            and o.geom.distance(ctx["B"]) < umbral]


def dimensionar_atraviesos(p: BaseGeometry, red: BaseGeometry, cuencas: list[BaseGeometry]) -> list[dict[str, Any]]:
    cruces = p.intersection(red)
    # Un cruce = un tramo continuo de cauce dentro de la obra (se agrupan los trozos a menos de 15 m).
    grupos = unary_union([g.buffer(15) for g in getattr(cruces, "geoms", [cruces]) if not g.is_empty])
    partes = list(getattr(grupos, "geoms", [grupos]))
    out = []
    for parte in partes:
        if parte.is_empty:
            continue
        pt = parte.representative_point()
        cuenca = next((c for c in cuencas if c.contains(pt)), None)
        area = cuenca.area / 1e6 if cuenca is not None else 0.9
        c = cajon(Q_ESPECIFICO, area, V_ADM)
        out.append({"tipo": "cajon", "x": round(pt.x, 1), "y": round(pt.y, 1), "area_cuenca_km2": round(area, 3),
                    "area_fuente": "cuenca de la Adenda (real)" if cuenca is not None else "0,9 km² (ilustrativo)",
                    "caudal_m3s": round(c.caudal_m3s, 2), "seccion_minima_m2": round(c.seccion_minima_m2, 2),
                    "lado_m": c.lado_m, "velocidad_ms": round(c.velocidad_ms, 2)})
    return out


def reparar(obra: Elemento, ctx: dict[str, Any], usar_llm: bool, l_max: int = 2) -> dict[str, Any]:
    obras = {o.id: o for o in ctx["obras"]}
    relevantes = [o for o in ctx["obras"] if o.geom.geom_type == "Polygon" and not any(n in o.capa for n in NO_TOPO)]
    red_el = [Elemento("RED", "Red hídrica (Adenda)", "red hídrica de referencia", ctx["red"], fijo=True)] if ctx["red"] else []
    g = grafo.construir(relevantes, ctx["bosque"], red_el)
    alc = grafo.alcance(g, obra.id, l_max)
    man = grafo.manijas(obra.geom, ctx["B"])
    anc = grafo.anclas(obra, g, obras)
    otras = unary_union([o.geom for o in relevantes if o.id != obra.id])
    d = Diseno(obra.geom, man, ctx["B"], otras, anc, ctx["red"])  # type: ignore[arg-type]
    nombres = [f"{m.id}_{eje}" for m in man for eje in ("dx", "dy")]
    indices = {n: i for i, n in enumerate(nombres)}
    x = np.zeros(d.n_var)
    reg: dict[str, Any] = {
        "obra": {"id": obra.id, "capa": obra.capa, "nombre": obra.nombre, "fija": es_fija(obra)},
        "grafo": {"alcance": {k: v for k, v in alc.items() if k != obra.id},
                  "conflictos": [v for v in g.neighbors(obra.id) if g.edges[obra.id, v]["tipo"] == "conflicto"],
                  "contactos_fijos": [v for v in g.neighbors(obra.id) if g.edges[obra.id, v]["tipo"] == "contacto"]},
        "manijas": [m.__dict__ for m in man], "iteraciones": [], "estado_final": ""}
    motivo = ""
    if es_fija(obra):
        motivo = "obra existente fija (no se puede mover)"
    elif not man:
        motivo = "sin tramo movible frente al bosque"
    elif anc is not None and anc.intersection(obra.geom).distance(ctx["B"]) < 30.0:
        vec = ", ".join(f"{v} {obras[v].nombre}" for v in reg["grafo"]["contactos_fijos"] if v in obras)
        motivo = (f"conflicto de topología: el empalme con {vec} está a {anc.intersection(obra.geom).distance(ctx["B"]):.1f} m del bosque; "
                  "ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme)")
    if motivo:
        res = d.chequear(x)
        reg["iteraciones"].append({"iteracion": 1, "resultados": [r.a_dict() for r in res], "operaciones": []})
        reg["estado_final"] = f"requiere decisión del diseñador: {motivo}"
        reg["_geom"] = obra.geom
        reg["H_total_m"] = 0.0
        return reg
    for it in range(1, 6):
        res = d.chequear(x)
        entrada: dict[str, Any] = {"iteracion": it, "resultados": [r.a_dict() for r in res], "operaciones": []}
        reg["iteraciones"].append(entrada)
        fallas = [r for r in res if r.estado == "falla"]
        if not fallas:
            reg["estado_final"] = "todas las reglas cumplen"
            break
        regla = fallas[0].regla
        aplicada = False
        for op in estrategias.formalizar(regla if regla in ("CONAF-01", "DGA-03") else "CONAF-01", usar_llm):
            info: dict[str, Any] = {"operacion": op.__dict__}
            if op.tipo in ("desplazar", "rodear"):
                base = x.copy()
                efectos, n_morris = morris(lambda X, b=base: d.s_conaf(d.aplicar(b + X)), nombres, 40.0)
                evitar = op.tipo == "rodear"
                objetivo = {"CONAF-01", "FORMA-01", "TOPO-01"}

                def valido(X: np.ndarray, b: np.ndarray = base, ev: bool = evitar, ob: set[str] = objetivo) -> bool:
                    if not d.valido(b + X, ob):
                        return False
                    return not (ev and ctx["red"] is not None and d.aplicar(b + X).intersects(ctx["red"]))

                b = buscar(d.n_var, efectos, indices, valido, por_etapa=800 if evitar else 30,
                           objetivo=10, direccional=not evitar)
                info.update({"morris_evaluaciones": n_morris,
                             "morris": [e.__dict__ for e in efectos[:8]],
                             "variables_descartadas": [e.variable for e in efectos if e.mu_star < 0.05 * efectos[0].mu_star],
                             "probados": b.probados, "validos": len(b.validos), "etapas": b.etapas})
                mejor = b.mejor()
                if mejor:
                    h, dx = mejor
                    x = base + dx
                    desp = np.linalg.norm(dx.reshape(-1, 2), axis=1)
                    info.update({"resultado": "aplicada", "H_m": round(h, 2),
                                 "desplazamiento_manijas_m": {m.id: round(float(v), 1) for m, v in zip(man, desp, strict=True) if v > 0.05},
                                 "distancia_bosque_m": round(d.aplicar(x).distance(ctx["B"]), 2)})
                    aplicada = True
                else:
                    info["resultado"] = f"inviable: 0 de {b.probados} alternativas cumplen todas las reglas"
            elif op.tipo == "atravieso" and ctx["red"] is not None:
                atr = dimensionar_atraviesos(d.aplicar(x), ctx["red"], ctx["cuencas"])
                d.atraviesos.extend(atr)
                info.update({"resultado": "aplicada", "atraviesos": atr})
                aplicada = bool(atr)
            else:
                info["resultado"] = "requiere decisión humana"
            entrada["operaciones"].append(info)
            if aplicada:
                break
        if not aplicada:
            reg["estado_final"] = f"requiere decisión del diseñador: sin alternativa factible para {regla}"
            break
    reg["x"] = [round(float(v), 3) for v in x]
    reg["H_total_m"] = round(distancia(x), 2)
    reg["_geom"] = d.aplicar(x)
    return reg


def comparar_con_adenda(obra: Elemento, ctx: dict[str, Any]) -> dict[str, Any]:
    cam = ctx["caminos_adenda"]
    if not cam:
        return {}
    cercano = min(cam, key=lambda e: e.geom.distance(obra.geom))
    return {"distancia_al_camino_EIA_m": round(cercano.geom.distance(obra.geom), 1),
            "distancia_bosque_m": round(cercano.geom.distance(ctx["B"]), 1),
            "cruza_red": bool(ctx["red"] is not None and cercano.geom.intersects(ctx["red"]))}


def geojson(ctx: dict[str, Any], reparados: dict[str, Any], ruta: Path) -> None:
    tr = Transformer.from_crs(32718, 4326, always_xy=True).transform
    feats = []

    def add(geom: BaseGeometry, **props: Any) -> None:
        feats.append({"type": "Feature", "properties": props, "geometry": mapping(transform(tr, geom))})

    for b in ctx["bosque"]:
        add(b.geom, capa="bosque_preservacion", id=b.id, real=True)
    add(ctx["B"].buffer(30), capa="franja_30m", real=True)
    if ctx["red"] is not None:
        add(ctx["red"], capa="red_hidrica_adenda", real=True)
    for oid, r in reparados.items():
        o = next(o for o in ctx["obras"] if o.id == oid)
        add(o.geom, capa="obra_original", id=oid, nombre=o.nombre, real=True)
        add(r["_geom"], capa="obra_reparada", id=oid, estado=r["estado_final"], real=False)
    ruta.write_text(json.dumps({"type": "FeatureCollection", "features": feats}), encoding="utf8")


def resumen_md(ctx: dict[str, Any], regs: dict[str, Any], t: float) -> str:
    L = ["# Reparación automática en Penco (geometría real del expediente)", "",
         f"- Bosque de preservación: {len(ctx['bosque'])} rodales, {ctx['B'].area / 1e4:.2f} ha (EIA, Anexo 3B-17).",
         f"- Red hídrica de referencia: {ctx['n_red']} tramos (Adenda, Anexo D). Atraviesos declarados en la Adenda: "
         f"{len(ctx['atraviesos_adenda'])}.",
         f"- Obras del EIA a menos de 30 m del bosque (polígonos): {len(candidatas(ctx))}.",
         f"- Supuestos: q = {Q_ESPECIFICO} m³/s/km² (documento del equipo), v_adm = {V_ADM} m/s (ilustrativo).",
         f"- Tiempo: {t:.0f} s.", "",
         "| Obra | Fija | Iteraciones | Estado final | H (m) | Dist. final al bosque (m) "
         "| Camino de la Adenda real más cercano: dist. bosque (m) / cruza red |",
         "|---|---|---|---|---|---|---|"]
    for oid, r in regs.items():
        dist = r["iteraciones"][-1]["resultados"][0]["valor"]
        ad = r.get("adenda_real", {})
        L.append(f"| {oid} {r['obra']['nombre']} | {'sí' if r['obra']['fija'] else 'no'} | {len(r['iteraciones'])} | "
                 f"{r['estado_final']} | {r.get('H_total_m', '—')} | {dist} | "
                 f"{ad.get('distancia_bosque_m', '—')} / {ad.get('cruza_red', '—')} |")
    L.append("")
    for oid, r in regs.items():
        L += [f"## {oid} · {r['obra']['nombre']}", ""]
        for it in r["iteraciones"]:
            estados = ", ".join(f"{x['regla']}={x['estado']}" + (f" (s={x['s']:.2f})" if x["s"] is not None else "")
                                for x in it["resultados"])
            L.append(f"- Iteración {it['iteracion']}: {estados}")
            for op in it.get("operaciones", []):
                o = op["operacion"]
                extra = ""
                if "probados" in op:
                    extra = (f"; Morris {op['morris_evaluaciones']} evaluaciones, {len(op['variables_descartadas'])} variables "
                             f"descartadas; {op['probados']} alternativas probadas, {op['validos']} válidas")
                if "H_m" in op:
                    extra += f"; elegida H = {op['H_m']} m, distancia {op['distancia_bosque_m']} m"
                if "atraviesos" in op:
                    extra += "; " + "; ".join(f"cajón {a['lado_m']}×{a['lado_m']} m (Q={a['caudal_m3s']} m³/s, "
                                              f"A={a['area_cuenca_km2']} km² {a['area_fuente']}, v={a['velocidad_ms']} m/s)"
                                              for a in op["atraviesos"])
                L.append(f"  - Operación {o['nombre']} ({o['tipo']}, {o['origen']}: {o['descripcion']}): {op['resultado']}{extra}")
        L.append("")
    return "\n".join(L)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--obras", nargs="*")
    ap.add_argument("--sin-llm", action="store_true")
    a = ap.parse_args()
    t0 = time.time()
    ctx = contexto()
    objetivos = [o for o in candidatas(ctx) if not a.obras or o.id in a.obras]
    SALIDA.mkdir(parents=True, exist_ok=True)
    regs: dict[str, Any] = {}
    for o in objetivos:
        print(f"{o.id} {o.nombre} ({o.geom.distance(ctx['B']):.1f} m)", flush=True)
        r = reparar(o, ctx, not a.sin_llm)
        r["adenda_real"] = comparar_con_adenda(o, ctx)
        regs[o.id] = r
        print(f"  -> {r['estado_final']} ({len(r['iteraciones'])} iteraciones)", flush=True)
    geojson(ctx, regs, SALIDA / "capas.geojson")
    (SALIDA / "registro.json").write_text(json.dumps({k: {kk: vv for kk, vv in v.items() if kk != "_geom"}
                                                      for k, v in regs.items()}, ensure_ascii=False, indent=1, default=str))
    (SALIDA / "resumen.md").write_text(resumen_md(ctx, regs, time.time() - t0), encoding="utf8")
    print(f"-> {SALIDA}")


if __name__ == "__main__":
    main()
