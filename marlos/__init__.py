"""Argos (paquete interno marlos): subir un EIA sin ICSARA, entrelazarlo, revisarlo con agentes por organismo y generar el ICSARA.

Contratos en docs/marlos/diseno.md.
"""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = Path(os.environ.get("INFRAHACK_DATA") or ROOT / "data")
SALIDA = Path(os.environ.get("MARLOS_SALIDA") or ROOT / "salida" / "marlos")
