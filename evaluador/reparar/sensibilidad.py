"""Sensibilidad de Morris (efectos elementales): qué variable mover primero y en qué dirección."""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

import numpy as np
from SALib.analyze import morris as morris_a
from SALib.sample import morris as morris_s


@dataclass
class Efecto:
    variable: str
    mu: float  # signo: dirección que mejora (s sube si mu > 0 al aumentar la variable)
    mu_star: float
    sigma: float


def morris(f: Callable[[np.ndarray], float], nombres: list[str], cota: float, trayectorias: int = 30,
           niveles: int = 6, semilla: int = 7) -> tuple[list[Efecto], int]:
    problema = {"num_vars": len(nombres), "names": nombres, "bounds": [[-cota, cota]] * len(nombres)}
    X = morris_s.sample(problema, trayectorias, num_levels=niveles, seed=semilla)
    Y = np.array([f(x) for x in X])
    res = morris_a.analyze(problema, X, Y, num_levels=niveles, seed=semilla)
    efectos = [Efecto(n, float(m), float(ms), float(s))
               for n, m, ms, s in zip(nombres, res["mu"], res["mu_star"], res["sigma"], strict=True)]
    return sorted(efectos, key=lambda e: -e.mu_star), len(X)
