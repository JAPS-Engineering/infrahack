"""Qué organismos revisan un proyecto: puntaje determinista con motivos visibles.

Se calcula sobre las observaciones reales de otros proyectos (salida/consolidado/observaciones.csv), **excluyendo el
proyecto evaluado** para no filtrar el resultado en una corrida a ciegas. Solo se sugieren organismos con perfil de
revisor (catalogos/perfiles/general/<ENT>.json).
"""
import csv
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

from . import ROOT

OBSERVACIONES = ROOT / "salida" / "consolidado" / "observaciones.csv"
PERFILES = ROOT / "catalogos" / "perfiles" / "general"
TOPE = 12
UMBRAL = 0.30
PESOS = {"sector": 0.45, "region": 0.15, "componentes": 0.30, "pas": 0.10}


def archivo_perfil(entidad: str) -> Path:
    return PERFILES / (entidad.replace(" ", "_") + ".json")


@lru_cache(maxsize=4)
def _filas(ruta: str) -> tuple:
    with open(ruta, encoding="utf8") as fh:
        return tuple(r for r in csv.DictReader(fh) if r["tipo_actor"] == "OAECA")


def estadisticas(excluir: str | None, ruta: Path | None = None):
    """Por organismo: proyectos observados (por sector y región), componentes y PAS, sin el proyecto excluido."""
    proyectos = {}  # id -> (sector, region)
    por_ent = defaultdict(lambda: {"proyectos": set(), "componentes": Counter(), "pas": Counter()})
    for r in _filas(str(ruta or OBSERVACIONES)):
        if r["id_expediente"] == excluir:
            continue
        proyectos[r["id_expediente"]] = (r["sector"], r["region"])
        e = por_ent[r["organismo_norm"]]
        e["proyectos"].add(r["id_expediente"])
        e["componentes"][r["componente"]] += 1
        if r["pas"]:
            e["pas"][r["pas"]] += 1
    return proyectos, por_ent


def sugerir(meta: dict, temas: dict[str, float], pas_citados: set[str], excluir: str | None = None,
            ruta: Path | None = None, tope: int = TOPE, umbral: float = UMBRAL) -> list[dict]:
    """meta: sector y region del proyecto; temas: densidad por componente en el EIA (menciones por 10 mil car.);
    pas_citados: artículos de PAS citados en el EIA. -> [{entidad, puntaje, motivos, sugerido, senales}] ordenado."""
    proyectos, por_ent = estadisticas(excluir, ruta)
    sector, region = meta.get("sector") or "", meta.get("region") or ""
    del_sector = {p for p, (s, _) in proyectos.items() if s == sector}
    de_region = {p for p, (_, r) in proyectos.items() if r == region}
    presentes = {k: min(v / 10.0, 1.0) for k, v in temas.items() if v >= 1.0}  # 10+ menciones/10k = tema pleno
    out = []
    for ent, e in por_ent.items():
        if not archivo_perfil(ent).exists():
            continue
        motivos, s = [], {}
        n_sec = len(e["proyectos"] & del_sector)
        s["sector"] = n_sec / len(del_sector) if del_sector else 0.0
        if del_sector:
            motivos.append(f"observó {n_sec} de {len(del_sector)} proyectos de {sector.lower() or 'este sector'}")
        n_reg = len(e["proyectos"] & de_region)
        # con pocos proyectos previos en la región la proporción no dice nada: se pondera por el tamaño de la muestra
        s["region"] = n_reg / len(de_region) * min(len(de_region) / 5, 1.0) if de_region else 0.0
        if de_region and n_reg:
            motivos.append(f"{n_reg} de {len(de_region)} proyectos de la {region}")
        total = sum(c for k, c in e["componentes"].items() if k not in ("general", "otro", "")) or 1
        aportes = sorted(((e["componentes"][k] / total * presentes[k], k) for k in presentes if e["componentes"][k]),
                         reverse=True)
        s["componentes"] = min(sum(a for a, _ in aportes) * 2, 1.0)
        if aportes[:3]:
            motivos.append("el EIA trata temas que suele observar: " + ", ".join(
                f"{k.replace('_', ' ')} ({e['componentes'][k] / total:.0%} de sus observaciones)" for _, k in aportes[:3]))
        pas = sorted(p for p in pas_citados if e["pas"][p])
        s["pas"] = min(len(pas) / 2, 1.0)
        if pas:
            motivos.append("el EIA cita PAS que ha observado: " + ", ".join(f"PAS {p}" for p in pas))
        puntaje = sum(PESOS[k] * v for k, v in s.items())
        out.append({"entidad": ent, "puntaje": round(puntaje, 3), "motivos": motivos,
                    "senales": {k: round(v, 3) for k, v in s.items()}})
    out.sort(key=lambda x: -x["puntaje"])
    for i, o in enumerate(out):
        o["sugerido"] = o["puntaje"] >= umbral and i < tope
    return out
