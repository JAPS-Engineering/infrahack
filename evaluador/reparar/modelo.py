"""Diseño parametrizado de una obra (manijas de deformación) y chequeo de TODAS las reglas geométricas.

Variables: (dx, dy) de cada manija, en metros. Cada vértice se mueve con el promedio ponderado (núcleo gaussiano)
de las manijas cercanas; en la zona de empalme con otras obras el movimiento es cero. Así el camino se desplaza
entero (conserva su ancho) y no se desconecta del resto del proyecto.
"""
from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np
from shapely import contains_xy
from shapely.geometry import Polygon
from shapely.geometry.base import BaseGeometry

from ..chequear import puntaje
from ..esquemas import Resultado
from .grafo import Manija

UMBRAL_BOSQUE = 30.0


@dataclass
class Diseno:
    original: Polygon
    manijas: list[Manija]
    bosque: BaseGeometry
    otras_obras: BaseGeometry | None = None
    anclas: BaseGeometry | None = None
    drenaje: BaseGeometry | None = None
    sigma: float = 25.0
    atraviesos: list[dict] = field(default_factory=list)

    def __post_init__(self) -> None:
        # Vértices cada ≤ 5 m: la deformación actúa sobre el borde, no solo sobre las esquinas.
        self.original = self.original.segmentize(5.0)
        c = np.asarray(self.original.exterior.coords)[:-1]
        self._xy = c
        h = np.array([[m.x, m.y] for m in self.manijas])
        d2 = ((c[:, None, :] - h[None, :, :]) ** 2).sum(-1)
        w = np.exp(-d2 / (2 * self.sigma**2))
        w[w < 1e-3] = 0.0
        if self.anclas is not None and not self.anclas.is_empty:
            w[contains_xy(self.anclas, c[:, 0], c[:, 1])] = 0.0
        self._w = w / np.maximum(1.0, w.sum(1, keepdims=True))
        self._ancho0 = 2 * self.original.area / self.original.length
        self._sup0 = 0.0 if self.otras_obras is None else self.original.intersection(self.otras_obras).area

    @property
    def n_var(self) -> int:
        return 2 * len(self.manijas)

    def aplicar(self, x: np.ndarray) -> Polygon:
        d = self._w @ np.asarray(x, dtype=float).reshape(-1, 2)
        nuevo = self._xy + d
        return Polygon(np.vstack([nuevo, nuevo[:1]]))

    # ------------------------------------------------------------ reglas

    def s_conaf(self, p: Polygon) -> float:
        return puntaje(p.distance(self.bosque), UMBRAL_BOSQUE, ">=")

    def chequear(self, x: np.ndarray, con_dga: bool = True) -> list[Resultado]:
        p = self.aplicar(x)
        dist = p.distance(self.bosque)
        res = [Resultado("CONAF-01", "cumple" if dist >= UMBRAL_BOSQUE else "falla", self.s_conaf(p), round(dist, 2),
                         UMBRAL_BOSQUE, f"distancia mínima al bosque de preservación {dist:.1f} m")]
        ancho = 2 * p.area / p.length if p.is_valid else 0.0
        ok_forma = p.is_valid and ancho >= 0.9 * self._ancho0 and 0.85 <= p.area / self.original.area <= 1.15
        res.append(Resultado("FORMA-01", "cumple" if ok_forma else "falla", None, round(ancho, 2), round(self._ancho0, 2),
                             "polígono válido, ancho y superficie conservados"))
        if self.otras_obras is not None:
            sup = p.intersection(self.otras_obras).area if p.is_valid else float("inf")
            res.append(Resultado("TOPO-01", "cumple" if sup <= self._sup0 + 1.0 else "falla", None, round(sup, 1),
                                 round(self._sup0, 1), "no se superpone con otras obras más que el original"))
        if con_dga and self.drenaje is not None:
            cruza = p.is_valid and p.intersects(self.drenaje)
            cubierto = any(a.get("tipo") == "cajon" for a in self.atraviesos)
            estado = "cumple" if (not cruza or cubierto) else "falla"
            res.append(Resultado("DGA-03", estado, None, cruza, None,
                                 "intercepta línea de flujo" + (" con atravieso tipo cajón (PAS 156)" if cruza and cubierto
                                                                else " sin atravieso" if cruza else ": no")))
        return res

    def valido(self, x: np.ndarray, reglas: set[str] | None = None) -> bool:
        return all(r.estado == "cumple" for r in self.chequear(x) if reglas is None or r.regla in reglas)
