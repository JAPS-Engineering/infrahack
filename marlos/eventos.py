"""Registro de eventos: cada trabajo (ingesta o corrida) solo agrega líneas JSON a un archivo.

El archivo es la fuente para el SSE (se reanuda por `id`), para reproducir una corrida y para las pruebas.
"""
import json
import threading
from datetime import UTC, datetime
from pathlib import Path


class Registro:
    def __init__(self, ruta: Path):
        self.ruta = Path(ruta)
        self.ruta.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._siguiente = sum(1 for _ in leer(self.ruta)) + 1 if self.ruta.exists() else 1

    def emitir(self, tipo: str, /, **datos) -> dict:  # posicional: los datos pueden traer su propio «tipo»
        with self._lock:
            evento = {"id": self._siguiente, "ts": datetime.now(UTC).isoformat(timespec="milliseconds"),
                      "tipo": tipo, "datos": datos}
            with open(self.ruta, "a", encoding="utf8") as fh:
                fh.write(json.dumps(evento, ensure_ascii=False) + "\n")
            self._siguiente += 1
            return evento


def leer(ruta: Path, desde: int = 0):
    """Eventos con id > desde. Ignora una última línea a medio escribir."""
    ruta = Path(ruta)
    if not ruta.exists():
        return
    with open(ruta, encoding="utf8") as fh:
        for linea in fh:
            if not linea.endswith("\n"):
                break
            try:
                e = json.loads(linea)
            except json.JSONDecodeError:
                continue
            if e["id"] > desde:
                yield e
