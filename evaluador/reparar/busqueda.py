"""Búsqueda del cambio mínimo: LHS condicionado por Morris (dirección y variables) y distancia euclidiana.

Como en Design Healing: se muestrea solo en las variables influyentes y en la dirección que mejora, ampliando el
rango por etapas hasta reunir alternativas válidas contra TODAS las reglas; se elige la más parecida al original.
"""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field

import numpy as np
from scipy.stats import qmc

from .sensibilidad import Efecto


@dataclass
class Busqueda:
    probados: int = 0
    validos: list[tuple[float, np.ndarray]] = field(default_factory=list)
    etapas: list[dict] = field(default_factory=list)

    def mejor(self) -> tuple[float, np.ndarray] | None:
        return min(self.validos, key=lambda t: t[0]) if self.validos else None


def distancia(x: np.ndarray, pesos: np.ndarray | None = None) -> float:
    """H_j: distancia euclidiana ponderada al diseño inicial (en metros si los pesos son 1)."""
    w = np.ones_like(x) if pesos is None else pesos
    return float(np.sqrt((w * x**2).sum()))


def buscar(n_var: int, efectos: list[Efecto], indices: dict[str, int], valido: Callable[[np.ndarray], bool],
           cotas: tuple[float, ...] = (15, 30, 45, 60, 90), por_etapa: int = 30, objetivo: int = 10,
           umbral_influencia: float = 0.05, semilla: int = 11, direccional: bool = True) -> Busqueda:
    maximo = max((e.mu_star for e in efectos), default=0.0)
    activas = [e for e in efectos if maximo and e.mu_star >= umbral_influencia * maximo]
    b = Busqueda()
    rng_seed = semilla
    for cota in cotas:
        lhs = qmc.LatinHypercube(d=len(activas), rng=np.random.default_rng(rng_seed))
        rng_seed += 1
        u = lhs.random(por_etapa)
        validos_etapa = 0
        for fila in u:
            x = np.zeros(n_var)
            for e, ui in zip(activas, fila, strict=True):
                if direccional:
                    x[indices[e.variable]] = (ui if e.mu > 0 else -ui) * cota
                else:
                    x[indices[e.variable]] = (2 * ui - 1) * cota
            b.probados += 1
            if valido(x):
                validos_etapa += 1
                b.validos.append((distancia(x), x))
        b.etapas.append({"cota_m": cota, "probados": por_etapa, "validos": validos_etapa})
        if len(b.validos) >= objetivo:
            break
    return b
