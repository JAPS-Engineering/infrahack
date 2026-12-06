"""Ubicaciones de los textos del EIA original descargado del SEIA."""
from pathlib import Path


def carpeta_eia(datos: Path, expediente: str) -> Path | None:
    base = datos / "eia" / expediente
    for carpeta in (base / "txt", base / "eia" / "txt"):
        if any(carpeta.glob("*.txt")):
            return carpeta
    return None
