"""Grafo de relaciones explícitas entre obras, bosque y drenaje: qué puede arreglar una falla y qué está fijo.

Nodos: obras (movibles o fijas), rodales (fijos), líneas de flujo (fijas) y manijas de deformación de la obra
que falla. Aristas: conflicto (distancia < umbral), contacto (obras que se tocan: el empalme no se mueve) y
pertenencia (manija -> obra). La búsqueda de vecinos se corta en ``l_max`` saltos y nunca atraviesa nodos fijos.
"""
from __future__ import annotations

from dataclasses import dataclass

import networkx as nx
import numpy as np
from shapely.geometry import Point
from shapely.geometry.base import BaseGeometry

from .geo import Elemento


@dataclass
class Manija:
    id: str
    x: float
    y: float
    distancia: float  # al bosque, en el punto de control


def construir(obras: list[Elemento], bosque: list[Elemento], drenaje: list[Elemento], umbral: float = 30.0,
              contacto: float = 1.0) -> nx.Graph:
    g = nx.Graph()
    for e in obras + bosque + drenaje:
        g.add_node(e.id, capa=e.capa, nombre=e.nombre, fijo=e.fijo, ilustrativo=e.ilustrativo)
    for o in obras:
        for b in bosque:
            d = o.geom.distance(b.geom)
            if d < umbral:
                g.add_edge(o.id, b.id, tipo="conflicto", distancia=round(d, 2))
        for q in drenaje:
            if o.geom.intersects(q.geom):
                g.add_edge(o.id, q.id, tipo="cruce")
    for i, a in enumerate(obras):
        for b2 in obras[i + 1:]:
            if a.geom.distance(b2.geom) <= contacto:
                g.add_edge(a.id, b2.id, tipo="contacto")
    return g


def manijas(obra: BaseGeometry, bosque: BaseGeometry, umbral: float = 30.0, paso: float = 25.0,
            margen: float = 15.0) -> list[Manija]:
    """Puntos de control sobre el borde de la obra que está a menos de umbral + margen del bosque."""
    borde = obra.exterior if obra.geom_type == "Polygon" else obra  # type: ignore[attr-defined]
    out: list[Manija] = []
    for t in np.arange(0.0, borde.length, paso):
        p = borde.interpolate(float(t))
        d = p.distance(bosque)
        if d < umbral + margen and all(Point(m.x, m.y).distance(p) >= paso * 0.9 for m in out):
            out.append(Manija(f"M{len(out) + 1:02d}", p.x, p.y, round(d, 2)))
    return out


def anclas(obra: Elemento, g: nx.Graph, obras: dict[str, Elemento], radio: float = 8.0) -> BaseGeometry | None:
    """Zona de empalme con obras que se tocan: ahí la deformación es cero (topología del proyecto)."""
    from shapely.ops import unary_union

    vecinos = [obras[v].geom for v in g.neighbors(obra.id) if g.edges[obra.id, v]["tipo"] == "contacto" and v in obras]
    if not vecinos:
        return None
    return unary_union([v.intersection(obra.geom.buffer(radio)).buffer(radio) for v in vecinos])


def alcance(g: nx.Graph, desde: str, l_max: int = 2) -> dict[str, int]:
    """Nodos alcanzables desde la obra que falla en ≤ l_max saltos sin pasar por nodos fijos."""
    vistos = {desde: 0}
    frontera = [desde]
    for nivel in range(1, l_max + 1):
        nueva = []
        for n in frontera:
            for v in g.neighbors(n):
                if v not in vistos:
                    vistos[v] = nivel
                    if not g.nodes[v].get("fijo"):
                        nueva.append(v)
        frontera = nueva
    return vistos
