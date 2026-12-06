"""Corrida de revisión: agentes por organismo y grupo, hallazgos verificados en vivo, oficios e ICSARA.

  salida/marlos/<proyecto>/corridas/<AAAAMMDD-HHMMSS-motor>/
    corrida.json  eventos.jsonl  hallazgos.jsonl  agentes/<ENT>/<GRUPO>/{perfil/, sim/}
    organismos/<ENT>/oficio.{jsonl,md}  icsara.{jsonl,md}
"""
import json
import re
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

from evaluador import llm

from . import ROOT, SALIDA, competencias, grupos, icsara
from .eventos import Registro
from .motores import Tarea, obtener
from .motores.base import faltantes
from .observaciones import Paginas, normalizar, verificar
from .seleccion import archivo_perfil, estadisticas

PARALELO = {"inkling": 6, "falso": 12, "claude": 3, "codex": 3}


def slug(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")


def perfiles(base: Path, info: dict, entidades: list[str], emitir) -> dict[str, dict]:
    """Perfil de cada organismo. A ciegas se reconstruyen sin el proyecto (perfiles.py --excluir, con caché de LLM)."""
    if not info.get("ciego"):
        return {e: json.loads(archivo_perfil(e).read_text(encoding="utf8")) for e in entidades}
    carpeta = base / "perfiles"
    faltan = [e for e in entidades if not (carpeta / f"{slug(e)}.json").exists()]
    if faltan:
        emitir("corrida_estado", estado="preparando", detalle=f"perfiles sin el proyecto: {', '.join(faltan)}")
        subprocess.run([sys.executable, "-m", "infrahack.perfiles", "--excluir", info["seia_id"], "--salida", str(carpeta),
                        *faltan], cwd=ROOT, check=True)
    return {e: json.loads((carpeta / f"{slug(e)}.json").read_text(encoding="utf8")) for e in entidades}


class Observador(threading.Thread):
    """Sigue los sim/*.jsonl de los agentes y emite cada hallazgo verificado apenas se escribe."""

    def __init__(self, carpeta: Path, tareas: dict[str, Tarea], paginas: Paginas, emitir, motor: str):
        super().__init__(daemon=True)
        self.carpeta, self.tareas, self.paginas, self.emitir, self.motor = carpeta, tareas, paginas, emitir, motor
        self.leidos: dict[Path, int] = {}
        self.hallazgos: list[dict] = []
        self.parar = threading.Event()
        self.lock = threading.Lock()

    def barrer(self) -> None:
        with self.lock:
            for agente, t in self.tareas.items():
                if not t.salida.exists():
                    continue
                lineas = t.salida.read_text(encoding="utf8").splitlines()
                ya = self.leidos.get(t.salida, 0)
                for linea in lineas[ya:]:
                    try:
                        crudo = json.loads(linea)
                    except json.JSONDecodeError:
                        continue
                    h = verificar(normalizar(crudo, t.entidad, agente, t.grupo, self.motor), self.paginas)
                    h["id"] = f"h{len(self.hallazgos) + 1:04d}"
                    self.hallazgos.append(h)
                    with open(self.carpeta / "hallazgos.jsonl", "a", encoding="utf8") as fh:
                        fh.write(json.dumps(h, ensure_ascii=False) + "\n")
                    self.emitir("hallazgo", **h)
                self.leidos[t.salida] = len(lineas)

    def run(self) -> None:
        while not self.parar.is_set():
            self.barrer()
            self.parar.wait(0.5)
        self.barrer()


def nuevo_id(motor: str) -> str:
    return f"{datetime.now():%Y%m%d-%H%M%S}-{motor}"


def estimar(proyecto: str, motor: str, organismos: list[str] | None = None, tope_grupos: int | None = None) -> dict:
    """Agentes, tokens y minutos aproximados, sin llamar a ningún modelo ni reconstruir perfiles."""
    base = SALIDA / proyecto
    info = json.loads((base / "proyecto.json").read_text(encoding="utf8"))
    indice = json.loads((base / "indice.json").read_text(encoding="utf8"))
    sugeridos = json.loads((base / "organismos.json").read_text(encoding="utf8"))
    entidades = organismos or [o["entidad"] for o in sugeridos if o["sugerido"]]
    textos = {p.stem: p.read_text(encoding="utf8", errors="replace") for p in (base / "eia").glob("*.txt")}
    _, por_ent = estadisticas(info.get("seia_id") if info.get("ciego") else None)
    eng = obtener(motor)
    total = {"agentes": 0, "tokens": 0, "minutos": 0.0}
    for e in entidades:
        stats = por_ent.get(e, {"componentes": {}, "pas": {}})
        lb = competencias.ficha(e, por_ent)["lb"]
        for g, docs in list(grupos.armar(indice, textos, stats["componentes"], set(), lb=lb).items())[:tope_grupos]:
            est = eng.estimar(Tarea(agente=f"{e}·{g}", entidad=e, grupo=g, docs=docs, perfil={}, contexto="",
                                    carpeta=base, eia=base / "eia"))
            total["agentes"] += 1
            total["tokens"] += est["tokens"]
            total["minutos"] += est["minutos"]
    # los agentes corren en paralelo: el tiempo de pared es el total repartido entre los que van a la vez
    total["minutos"] = round(total["minutos"] / max(min(PARALELO.get(motor, 3), total["agentes"]), 1), 1)
    return total


def ejecutar(proyecto: str, motor: str = "inkling", organismos: list[str] | None = None, tope_grupos: int | None = None,
             cancelado: threading.Event | None = None, cid: str | None = None) -> Path:
    base = SALIDA / proyecto
    info = json.loads((base / "proyecto.json").read_text(encoding="utf8"))
    indice = json.loads((base / "indice.json").read_text(encoding="utf8"))
    sugeridos = json.loads((base / "organismos.json").read_text(encoding="utf8"))
    entidades = organismos or [o["entidad"] for o in sugeridos if o["sugerido"]]
    textos = {p.stem: p.read_text(encoding="utf8", errors="replace") for p in (base / "eia").glob("*.txt")}
    cid = cid or nuevo_id(motor)
    carpeta = base / "corridas" / cid
    carpeta.mkdir(parents=True)
    reg = Registro(carpeta / "eventos.jsonl")
    emitir = reg.emitir
    cancelado = cancelado or threading.Event()
    corrida = {"id": cid, "proyecto": proyecto, "motor": motor, "organismos": entidades, "ciego": info.get("ciego"),
               "inicio": datetime.now().isoformat(timespec="seconds"), "estado": "preparando"}
    (carpeta / "corrida.json").write_text(json.dumps(corrida, ensure_ascii=False, indent=1), encoding="utf8")
    emitir("corrida_estado", estado="preparando", motor=motor, organismos=entidades)

    eng = obtener(motor)
    perfil = perfiles(base, info, entidades, emitir)
    _, por_ent = estadisticas(info.get("seia_id") if info.get("ciego") else None)
    pas_citados = set(info.get("resumen", {}).get("pas_citados", []))
    contexto = (f"{info.get('nombre')} ({info.get('tipo_presentacion') or 'EIA'}), sector {info.get('sector') or 'por confirmar'}, "
                f"{info.get('region') or 'región por confirmar'}, comuna {info.get('comuna') or 'por confirmar'}; "
                f"titular {info.get('titular') or 'por confirmar'}")
    tareas: dict[str, Tarea] = {}
    for e in entidades:
        stats = por_ent.get(e, {"componentes": {}, "pas": {}})
        ficha = competencias.ficha(e, por_ent)  # qué observa y qué no (motor y filtro posterior)
        gs = grupos.armar(indice, textos, stats["componentes"], {p for p in pas_citados if stats["pas"].get(p)},
                          lb=ficha["lb"])
        for g, docs in list(gs.items())[:tope_grupos]:
            agente = f"{e}·{g}"
            c = carpeta / "agentes" / slug(e) / g
            (c / "perfil").mkdir(parents=True, exist_ok=True)
            (c / "perfil" / "perfil.json").write_text(json.dumps(perfil[e], ensure_ascii=False), encoding="utf8")
            tareas[agente] = Tarea(agente=agente, entidad=e, grupo=g, docs=docs, perfil=perfil[e], contexto=contexto,
                                   carpeta=c, eia=base / "eia", indice=indice, faltantes=faltantes(indice), ficha=ficha)
    estimacion = {k: sum(eng.estimar(t)[k] for t in tareas.values()) for k in ("tokens", "minutos")}
    emitir("corrida_estado", estado="revisando", agentes=len(tareas), estimacion=estimacion)

    obs = Observador(carpeta, tareas, Paginas(textos), emitir, motor)
    obs.start()
    version = {"n": 0}
    lock = threading.Lock()

    def actualizar_icsara():
        with lock:
            obs.barrer()
            version["n"] += 1
            por_cap = icsara.escribir(icsara.consolidar([h for h in obs.hallazgos]), info, carpeta)
            emitir("icsara_actualizado", version=version["n"], por_capitulo=por_cap)

    def correr(t: Tarea):
        emitir("agente_aparece", agente=t.agente, entidad=t.entidad, grupo=t.grupo, docs=t.docs)
        t0 = time.time()
        try:
            uso = eng.revisar(t, emitir, cancelado)
            ok = True
        except Exception as ex:  # noqa: BLE001  (un agente que falla no tumba la corrida)
            uso, ok = {}, False
            emitir("error", donde=t.agente, mensaje=str(ex)[:300])
        n = len(t.salida.read_text(encoding="utf8").splitlines()) if t.salida.exists() else 0
        emitir("agente_termina", agente=t.agente, n=n, segundos=round(time.time() - t0, 1), ok=ok, **uso)
        actualizar_icsara()

    try:
        with ThreadPoolExecutor(PARALELO.get(motor, 3)) as ex:
            list(ex.map(correr, tareas.values()))
    except KeyboardInterrupt:
        cancelado.set()
    obs.parar.set()
    obs.join()
    emitir("corrida_estado", estado="consolidando")
    for e, ofi in icsara.oficios(obs.hallazgos).items():
        d = carpeta / "organismos" / slug(e)
        d.mkdir(parents=True, exist_ok=True)
        with open(d / "oficio.jsonl", "w", encoding="utf8") as fh:
            for o in ofi:
                fh.write(json.dumps(o, ensure_ascii=False) + "\n")
        emitir("oficio_listo", entidad=e, n=len(ofi))
    actualizar_icsara()
    emitir("uso", tokens=int(llm.USO["tokens_entrada"] + llm.USO["tokens_salida"]), llamadas=int(llm.USO["llamadas"]),
           cache=int(llm.USO["cache"]))
    estado = "cancelada" if cancelado.is_set() else "terminada"
    finales = [json.loads(linea) for linea in (carpeta / "icsara.jsonl").read_text(encoding="utf8").splitlines()]
    corrida.update(estado=estado, fin=datetime.now().isoformat(timespec="seconds"), agentes=len(tareas),
                   hallazgos=len(obs.hallazgos), verificados=sum(any(c["verificada"] for c in h["citas"]) for h in obs.hallazgos),
                   icsara=len(finales), uso={k: int(v) for k, v in llm.USO.items()})
    (carpeta / "corrida.json").write_text(json.dumps(corrida, ensure_ascii=False, indent=1), encoding="utf8")
    emitir("corrida_estado", estado=estado)
    print(f"{cid}: {len(tareas)} agentes, {corrida['hallazgos']} hallazgos ({corrida['verificados']} con cita verificada), "
          f"ICSARA de {corrida['icsara']} observaciones -> {carpeta}", file=sys.stderr)
    shutil.rmtree(carpeta / "agentes" / "_tmp", ignore_errors=True)
    return carpeta
