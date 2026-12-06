"""Dimensionamiento hidráulico mínimo para un atravieso tipo cajón (método racional simplificado)."""
from __future__ import annotations

import math
from dataclasses import dataclass


@dataclass(frozen=True)
class Cajon:
    caudal_m3s: float
    seccion_minima_m2: float
    lado_m: float
    velocidad_ms: float


def cajon(q_especifico: float, area_km2: float, v_adm: float, paso: float = 0.1) -> Cajon:
    """Q = q·A; sección mínima = Q/v_adm; lado cuadrado redondeado hacia arriba al ``paso``."""
    if min(q_especifico, area_km2, v_adm, paso) <= 0:
        raise ValueError("parámetros deben ser positivos")
    q = q_especifico * area_km2
    s_min = q / v_adm
    lado = math.ceil(round(math.sqrt(s_min) / paso, 9)) * paso
    return Cajon(q, s_min, round(lado, 3), q / lado**2)
