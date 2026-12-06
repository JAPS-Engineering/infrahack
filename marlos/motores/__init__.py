"""Motores de revisión elegibles por corrida."""
from .base import Motor, Tarea  # noqa: F401

MOTORES = ("inkling", "falso", "claude", "codex")


def obtener(nombre: str) -> Motor:
    if nombre == "inkling":
        from .inkling import Inkling
        return Inkling()
    if nombre == "falso":
        from .falso import Falso
        return Falso()
    if nombre in ("claude", "codex"):
        raise NotImplementedError(f"el motor {nombre} llega en el hito 6 (agentes con herramientas)")
    raise ValueError(f"motor desconocido: {nombre} (opciones: {', '.join(MOTORES)})")
