"""Interfaz común de los motores: cada agente (organismo + grupo) escribe sus observaciones en `sim/<grupo>.jsonl`
de su carpeta y emite `agente_lee`, `agente_busca` y `uso`. El orquestador sigue esos archivos y emite los hallazgos
verificados, así se ven en vivo con cualquier motor."""
import json
import threading
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Protocol

Emitir = Callable[..., dict]


@dataclass
class Tarea:
    agente: str                 # «SAG·linea_base»
    entidad: str
    grupo: str
    docs: list[str]             # nombres de documento (sin .txt) que le tocan
    perfil: dict
    contexto: str               # proyecto, tipo, región
    carpeta: Path               # carpeta aislada del agente: eia/, perfil/, sim/
    eia: Path                   # textos del EIA del proyecto (para motores sin herramientas)
    indice: dict = field(default_factory=dict)
    faltantes: list[str] = field(default_factory=list)  # citado por el EIA pero no está en el material

    @property
    def salida(self) -> Path:
        return self.carpeta / "sim" / f"{self.grupo}.jsonl"

    def escribir(self, observacion: dict) -> None:
        self.salida.parent.mkdir(parents=True, exist_ok=True)
        with open(self.salida, "a", encoding="utf8") as fh:
            fh.write(json.dumps(observacion, ensure_ascii=False) + "\n")


class Motor(Protocol):
    nombre: str

    def revisar(self, tarea: Tarea, emitir: Emitir, cancelado: threading.Event) -> dict:
        """Revisa y escribe en tarea.salida. -> {"llamadas": n} (y "tokens" si el motor los conoce por agente)."""
        ...

    def estimar(self, tarea: Tarea) -> dict:
        """-> {"tokens": n, "minutos": m} aproximados, sin llamar a nada."""
        ...


def faltantes(indice: dict) -> list[str]:
    """Anexos citados que no están y capítulos ausentes en la numeración: no son omisiones del titular."""
    out = sorted(d["titulo"] for d in indice.values() if d.get("faltante"))
    caps = {d["capitulo"] for d in indice.values() if d.get("tipo") == "capitulo" and d.get("capitulo")}
    if caps:
        out += [f"Capítulo {n} (no está en el material)" for n in range(1, max(caps) + 1) if n not in caps]
    return out


def checklist(perfil: dict) -> str:
    return "\n".join(f"{n}. {it['titulo']}: {it['pregunta']} | para no ser observado: {it['que_revisar']} | "
                     f"señales: {it['senales_de_alerta']} | aplica a: {it.get('aplica_a', '')}"
                     for n, it in enumerate(perfil.get("checklist", []), 1))
