"""Motor falso: sin LLM. Lee los documentos del grupo a ritmo fijo y escribe observaciones armadas con el checklist
del perfil y frases reales de los documentos (citas verificables). Para pruebas, para construir la interfaz y demos."""
import os
import random
import re
import threading
import time
from pathlib import Path

from .base import Emitir, Tarea

CAPITULO_DE_GRUPO = {"descripcion": "descripcion_proyecto", "linea_base": "linea_base", "impactos": "prediccion_impactos",
                     "medidas_seguimiento": "medidas", "normativa_pas": "pas"}


class Falso:
    nombre = "falso"

    def __init__(self, ritmo: float | None = None, semilla: int = 7):
        self.ritmo = float(os.environ.get("MARLOS_FALSO_RITMO", "0.3")) if ritmo is None else ritmo
        self.semilla = semilla

    def estimar(self, tarea: Tarea) -> dict:
        return {"tokens": 0, "minutos": round(len(tarea.docs) * self.ritmo * 3 / 60, 1)}

    def revisar(self, tarea: Tarea, emitir: Emitir, cancelado: threading.Event) -> dict:
        azar = random.Random(f"{self.semilla}-{tarea.agente}")
        items = tarea.perfil.get("checklist") or [{"titulo": "Antecedentes", "pregunta": "complementar los antecedentes",
                                                    "componente": "general"}]
        for doc in tarea.docs:
            if cancelado.is_set():
                return {}
            paginas = (Path(tarea.eia) / f"{doc}.txt").read_text(encoding="utf8", errors="replace").split("\f")
            utiles = [i for i, p in enumerate(paginas) if len(p.strip()) > 200] or [0]
            for i in sorted(azar.sample(utiles, min(3, len(utiles)))):
                emitir("agente_lee", agente=tarea.agente, doc=doc, pag_ini=i + 1, pag_fin=i + 1)
                time.sleep(self.ritmo)
                frases = [f.strip() for f in re.split(r"(?<=[.;:])\s+", " ".join(paginas[i].split())) if 60 <= len(f.strip()) <= 260]
                if not frases or azar.random() > 0.45:
                    continue
                it = azar.choice(items)
                pregunta = str(it.get("pregunta", "")).rstrip("?¿").strip()
                grupo = re.sub(r"_\d+$", "", tarea.grupo)
                tarea.escribir({
                    "capitulo_icsara": CAPITULO_DE_GRUPO.get(grupo, "otro"),
                    "componente": it.get("componente") or "general", "item_perfil": it.get("titulo", ""),
                    "gravedad": azar.choice(["alta", "media", "media", "baja"]),
                    "tipo": azar.choice(["insuficiencia", "omision", "inconsistencia"]),
                    "observacion": f"Se solicita al titular aclarar {it.get('titulo', 'este punto').lower()}: "
                                   f"{pregunta[:1].lower() + pregunta[1:]}.",
                    "citas": [{"doc": doc, "pag": i + 1, "texto": azar.choice(frases)}], "confianza": "media",
                })
        return {"llamadas": 0}
