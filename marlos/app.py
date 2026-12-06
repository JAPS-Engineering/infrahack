"""API de Argos (FastAPI, solo 127.0.0.1). Contratos en docs/marlos/diseno.md.

Cada trabajo (ingesta o corrida) corre en un hilo y solo escribe su eventos.jsonl; el SSE sigue ese archivo, se reanuda
con Last-Event-ID y reproduce una corrida terminada a su ritmo original (`?ritmo=1`), acelerado (`10`) o de golpe (`0`).
"""
import asyncio
import csv
import json
import os
import shutil
import threading
import time
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, PlainTextResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from starlette.datastructures import UploadFile  # el formulario entrega el de Starlette

from . import ROOT, SALIDA, argos, corrida, evaluar, ingesta, seleccion
from .eventos import leer
from .motores import MOTORES

app = FastAPI(title="Argos", version="0.1")
CANCELAR: dict[str, threading.Event] = {}
FINALES_CORRIDA = {"terminada", "cancelada", "error"}


@app.middleware("http")
async def limitar_demo(request: Request, call_next):
    proyecto = os.environ.get("ARGOS_DEMO_PROYECTO")
    if proyecto:
        if request.method not in {"GET", "HEAD"}:
            return Response(status_code=405, headers={"Allow": "GET, HEAD"})
        partes = request.url.path.strip("/").split("/")
        if partes[0] == "api" and partes[:3] != ["api", "proyectos", proyecto]:
            return Response(status_code=404)
    return await call_next(request)


def proyecto_dir(p: str) -> Path:
    base = SALIDA / p
    if not (base / "proyecto.json").exists() or ".." in p:
        raise HTTPException(404, f"proyecto {p} no existe")
    return base


def corrida_dir(p: str, c: str) -> Path:
    d = proyecto_dir(p) / "corridas" / c
    if not (d / "corrida.json").exists() or ".." in c:
        raise HTTPException(404, f"corrida {c} no existe")
    return d


def leer_json(ruta: Path):
    return json.loads(ruta.read_text(encoding="utf8"))


def en_hilo(hilo: str, fn, /, *args, **kwargs) -> None:
    def correr():
        try:
            fn(*args, **kwargs)
        except Exception as e:  # noqa: BLE001  (el error queda en los eventos del trabajo)
            print(f"[{hilo}] {e}")
    threading.Thread(target=correr, name=hilo, daemon=True).start()


# ---------------------------------------------------------------- proyectos

class NuevoSeia(BaseModel):
    seia_id: str
    ciego: bool = True


@app.post("/api/proyectos")
async def crear_proyecto(request: Request):
    """JSON {seia_id, ciego} o multipart {nombre, sector?, region?, archivos[]} (PDF o ZIP)."""
    if request.headers.get("content-type", "").startswith("application/json"):
        datos = NuevoSeia(**(await request.json()))
        if ingesta.carpeta_eia(datos.seia_id) is None:
            raise HTTPException(422, f"el EIA de {datos.seia_id} no está descargado en data/eia/{datos.seia_id}")
        pid = ingesta.nuevo_id({"seia_id": datos.seia_id})
        en_hilo(f"ingesta-{pid}", ingesta.crear, seia_id=datos.seia_id, ciego=datos.ciego, proyecto=pid)
        return {"proyecto": pid}
    form = await request.form()
    nombre = str(form.get("nombre") or "Proyecto sin nombre")
    archivos = [a for a in form.getlist("archivos") if isinstance(a, UploadFile) and a.filename]
    if not archivos:
        raise HTTPException(422, "sube al menos un PDF o ZIP del EIA")
    pid = ingesta.nuevo_id({"nombre": nombre})
    subidas = SALIDA / pid / "subidas"
    subidas.mkdir(parents=True, exist_ok=True)
    rutas = []
    for a in archivos:
        destino = subidas / Path(a.filename or "archivo.pdf").name
        with open(destino, "wb") as fh:
            shutil.copyfileobj(a.file, fh)
        rutas.append(destino)
    meta = {k: str(form.get(k)) for k in ("sector", "region") if form.get(k)}
    en_hilo(f"ingesta-{pid}", ingesta.crear, archivos=rutas, nombre=nombre, meta=meta, proyecto=pid)
    return {"proyecto": pid}


@app.get("/api/proyectos")
def listar_proyectos():
    if not SALIDA.exists():
        return []
    return sorted((leer_json(p / "proyecto.json") for p in SALIDA.iterdir() if (p / "proyecto.json").exists()),
                  key=lambda x: x["id"])


@app.get("/api/proyectos/{p}")
def ver_proyecto(p: str):
    base = proyecto_dir(p)
    corridas = sorted((leer_json(c / "corrida.json") for c in (base / "corridas").glob("*") if (c / "corrida.json").exists()),
                      key=lambda x: x["id"], reverse=True) if (base / "corridas").exists() else []
    organismos = leer_json(base / "organismos.json") if (base / "organismos.json").exists() else []
    info = leer_json(base / "proyecto.json")
    return {**info, "organismos": organismos, "corridas": corridas, "argos": argos.carpeta(info.get("seia_id")) is not None}


@app.get("/api/proyectos/{p}/argos/{archivo}")
def datos_argos(p: str, archivo: str):
    """geometria, sesion o iteracion del mapa y la iteración de Penco; 404 si el proyecto no tiene esos datos."""
    nombre = f"{archivo}.json"
    d = argos.carpeta(leer_json(proyecto_dir(p) / "proyecto.json").get("seia_id"))
    if d is None or nombre not in argos.FUENTES:
        raise HTTPException(404, f"el proyecto {p} no tiene datos de mapa e iteración ({archivo})")
    return FileResponse(d / nombre, media_type="application/json")


@app.get("/api/proyectos/{p}/grafo")
def grafo(p: str):
    base = proyecto_dir(p)
    indice = leer_json(base / "indice.json") if (base / "indice.json").exists() else {}
    enlaces = [json.loads(linea) for linea in (base / "enlaces.jsonl").read_text(encoding="utf8").splitlines()] \
        if (base / "enlaces.jsonl").exists() else []
    campos = ("titulo", "tipo", "capitulo", "anexo", "apendice", "rol", "paginas", "faltante", "portada")
    return {"nodes": [{"id": k, **{c: v.get(c) for c in campos}} for k, v in indice.items()],
            "links": [{"s": e["de"], "t": e["a"], "verbo": e["verbo"], "motivo": e["motivo"]} for e in enlaces]}


@app.get("/api/proyectos/{p}/docs/{doc}/paginas/{n}", response_class=PlainTextResponse)
def pagina(p: str, doc: str, n: int):
    txt = proyecto_dir(p) / "eia" / f"{Path(doc).name}.txt"
    if not txt.exists():
        raise HTTPException(404, f"documento {doc} no existe")
    paginas = txt.read_text(encoding="utf8", errors="replace").split("\f")
    if not 1 <= n <= len(paginas):
        raise HTTPException(404, f"{doc} tiene {len(paginas)} páginas")
    return paginas[n - 1]


# ---------------------------------------------------------------- corridas

class NuevaCorrida(BaseModel):
    motor: str = "inkling"
    organismos: list[str] | None = None
    tope_grupos: int | None = None


@app.post("/api/proyectos/{p}/estimar")
def estimar(p: str, datos: NuevaCorrida):
    proyecto_dir(p)
    if datos.motor not in MOTORES:
        raise HTTPException(422, f"motor desconocido: {datos.motor}")
    try:
        return corrida.estimar(p, datos.motor, datos.organismos, datos.tope_grupos)
    except NotImplementedError as e:
        raise HTTPException(422, str(e)) from e


@app.post("/api/proyectos/{p}/corridas")
def lanzar(p: str, datos: NuevaCorrida):
    base = proyecto_dir(p)
    if leer_json(base / "proyecto.json").get("estado") != "lista":
        raise HTTPException(409, "el proyecto todavía se está ingiriendo")
    if datos.motor not in MOTORES:
        raise HTTPException(422, f"motor desconocido: {datos.motor}")
    from .motores import obtener
    try:
        obtener(datos.motor)
    except NotImplementedError as e:
        raise HTTPException(422, str(e)) from e
    cid = corrida.nuevo_id(datos.motor)
    CANCELAR[cid] = threading.Event()
    en_hilo(f"corrida-{cid}", corrida.ejecutar, p, datos.motor, datos.organismos, datos.tope_grupos, CANCELAR[cid], cid)
    for _ in range(100):  # el cliente abre el SSE apenas recibe el id: que la carpeta ya exista
        if (base / "corridas" / cid / "corrida.json").exists():
            break
        time.sleep(0.03)
    return {"corrida": cid}


@app.post("/api/proyectos/{p}/corridas/{c}/cancelar")
def cancelar(p: str, c: str):
    proyecto_dir(p)
    if c not in CANCELAR:
        raise HTTPException(404, "la corrida no está en curso en este servidor")
    CANCELAR[c].set()
    return {"cancelada": True}


@app.get("/api/proyectos/{p}/corridas/{c}")
def ver_corrida(p: str, c: str):
    return leer_json(corrida_dir(p, c) / "corrida.json")


@app.get("/api/proyectos/{p}/corridas/{c}/hallazgos")
def hallazgos(p: str, c: str):
    f = corrida_dir(p, c) / "hallazgos.jsonl"
    return [json.loads(linea) for linea in f.read_text(encoding="utf8").splitlines()] if f.exists() else []


@app.get("/api/proyectos/{p}/corridas/{c}/icsara")
def ver_icsara(p: str, c: str, formato: str = "json"):
    d = corrida_dir(p, c)
    if formato == "md":
        f = d / "icsara.md"
        if not f.exists():
            raise HTTPException(404, "el ICSARA todavía no se genera")
        return FileResponse(f, media_type="text/markdown; charset=utf-8", filename=f"ICSARA-{p}-{c}.md")
    f = d / "icsara.jsonl"
    if not f.is_file():
        raise HTTPException(404, "el ICSARA todavía no se genera")
    return [json.loads(linea) for linea in f.read_text(encoding="utf8").splitlines()]


def carpeta_evaluacion(d: Path) -> Path:
    """La del juez Claude si existe: el juez inkling es indulgente (marca casi todo como útil)."""
    claude = d / "evaluacion-claude"
    return claude if (claude / "resumen.json").exists() else d / "evaluacion"


@app.get("/api/proyectos/{p}/corridas/{c}/evaluacion")
def ver_evaluacion(p: str, c: str, response: Response):
    carpeta = carpeta_evaluacion(corrida_dir(p, c))
    f = carpeta / "resumen.json"
    if not f.exists():
        raise HTTPException(404, "sin evaluación (solo a ciegas, al terminar: python -m marlos evaluar)")
    response.headers["X-Marlos-Juez"] = "claude" if carpeta.name.endswith("claude") else "inkling"
    return leer_json(f)


@app.get("/api/proyectos/{p}/corridas/{c}/evaluacion/reales")
def reales_por_organismo(p: str, c: str):
    """Observaciones reales de ronda 1 por organismo. Solo a ciegas y con la corrida terminada (la Comparación)."""
    d = corrida_dir(p, c)
    info = leer_json(proyecto_dir(p) / "proyecto.json")
    if not info.get("ciego") or leer_json(d / "corrida.json").get("estado") != "terminada":
        raise HTTPException(404, "los oficios reales se abren solo al terminar una corrida a ciegas")
    conteo: dict[str, int] = {}
    with open(seleccion.OBSERVACIONES, encoding="utf8") as fh:
        for r in csv.DictReader(fh):
            if r["id_expediente"] == info["seia_id"] and r["ronda"] == "1" and r["tipo_actor"] == "OAECA" \
                    and not r.get("repetida"):
                conteo[r["organismo_norm"]] = conteo.get(r["organismo_norm"], 0) + 1
    return dict(sorted(conteo.items(), key=lambda kv: (-kv[1], kv[0])))


@app.get("/api/proyectos/{p}/corridas/{c}/evaluacion/detalle/{entidad}")
def detalle_evaluacion(p: str, c: str, entidad: str):
    """Juicio de un organismo, observación real por observación real, con su texto de ronda 1."""
    f = carpeta_evaluacion(corrida_dir(p, c)) / f"{entidad.replace(' ', '_')}.json"
    if ".." in entidad or "/" in entidad or not f.exists():
        raise HTTPException(404, f"sin evaluación de {entidad}")
    datos = leer_json(f)
    info = leer_json(proyecto_dir(p) / "proyecto.json")
    r1, _ = evaluar.reales(info.get("seia_id") or "", entidad, seleccion.OBSERVACIONES)
    reales = []
    for j in (datos.get("juicio") or {}).get("reales", []):
        n = int(j["id"][1:]) if str(j.get("id", "")).startswith("R") and j["id"][1:].isdigit() else 0
        fila = r1[n - 1] if 0 < n <= len(r1) else {}
        reales.append({**j, "capitulo_icsara": fila.get("capitulo_icsara"), "componente": fila.get("componente"),
                       "resumen": fila.get("resumen")})
    return {"entidad": entidad, "metricas": datos.get("metricas"), "reales": reales}


# ---------------------------------------------------------------- eventos (SSE)

def es_final(e: dict, de_corrida: bool) -> bool:
    if de_corrida:
        return e["tipo"] == "corrida_estado" and e["datos"].get("estado") in FINALES_CORRIDA
    return (e["tipo"] == "ingesta_estado" and e["datos"].get("fase") == "lista") or e["tipo"] == "error"


async def flujo(ruta: Path, desde: int, de_corrida: bool, ritmo: float | None, request: Request):
    previo = None
    while True:
        nuevos = list(leer(ruta, desde))
        for e in nuevos:
            if ritmo and previo:  # reproducción: respeta (o acelera) la separación original entre eventos
                pausa = (datetime.fromisoformat(e["ts"]) - datetime.fromisoformat(previo)).total_seconds() / ritmo
                await asyncio.sleep(min(max(pausa, 0), 5))
            previo = e["ts"]
            desde = e["id"]
            yield f"id: {e['id']}\nevent: {e['tipo']}\ndata: {json.dumps(e, ensure_ascii=False)}\n\n"
            if es_final(e, de_corrida):
                return
        if await request.is_disconnected():
            return
        if not nuevos:
            yield ": sigue\n\n"  # latido: mantiene viva la conexión
            await asyncio.sleep(0.4)


def sse(ruta: Path, request: Request, de_corrida: bool, desde: int, ritmo: float | None):
    ultimo = request.headers.get("last-event-id")
    inicio = int(ultimo) if ultimo and ultimo.isdigit() else desde
    return StreamingResponse(flujo(ruta, inicio, de_corrida, ritmo, request), media_type="text/event-stream",
                             headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})


@app.get("/api/proyectos/{p}/eventos")
def eventos_proyecto(p: str, request: Request, desde: int = 0, ritmo: float | None = None):
    return sse(proyecto_dir(p) / "eventos.jsonl", request, False, desde, ritmo)


@app.get("/api/proyectos/{p}/corridas/{c}/eventos")
def eventos_corrida(p: str, c: str, request: Request, desde: int = 0, ritmo: float | None = None):
    return sse(corrida_dir(p, c) / "eventos.jsonl", request, True, desde, ritmo)


WEB = ROOT / "marlos-web" / "dist"
if WEB.exists():
    app.mount("/", StaticFiles(directory=WEB, html=True), name="web")
