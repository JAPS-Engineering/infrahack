"""Mapa e iteración de Penco (Tierras Raras Penco) para las vistas Mapa e Iteración de Argos.

Vienen de la demo de Octavio Aguila (repo octavioaguila/hack-infra-gato-andino), que antes también se llamaba Argos:
cruza el diseño de obra con la línea de base, detecta choques (un camino a menos de 30 m de bosque nativo) y propone
el cambio mínimo. Este paquete no corre ese motor: importa su salida. Los nombres internos (módulo argos, carpeta
datos/argos/, FormatoArgos) se refieren a esa demo.

  python -m marlos argos importar <repo-argos> [--proyecto 2161730166]

escribe datos/argos/<seia_id>/ (versionado) con geometria.json (de demo-modulo/data.js), sesion.json
(solucion2-grafo/salida/sesion.json, contrato docs/contrato-eventos.md), iteracion.json
(demo-interactivo/iteracion-mock.json) y PROCEDENCIA.md. Un proyecto tiene Argos si existe esa carpeta.
"""
import json
import subprocess
from datetime import datetime
from pathlib import Path

from . import ROOT

CARPETA = ROOT / "datos" / "argos"
FUENTES = {
    "geometria.json": "demo-modulo/data.js",
    "sesion.json": "solucion2-grafo/salida/sesion.json",
    "iteracion.json": "demo-interactivo/iteracion-mock.json",
}
# Claves que usa la interfaz: si Argos cambia su formato, la importación falla aquí y no en el navegador.
CLAVES_L = ("bnp_eia", "bnp_ad", "roads_eia", "roads_eia_bad", "roads_eia_ids", "roads_ad", "axes_ad", "streams",
            "axis0", "axis_best", "fates", "eia_min_pt", "ad_eia_pt", "ctrl_pts", "ctrl_best")
CLAVES_R = ("hw", "eia_min_d", "d_ad_eia", "d_ad_ad", "ha_eia", "ha_ad", "best", "tramo")


class FormatoArgos(ValueError):
    pass


def carpeta(seia_id: str | None) -> Path | None:
    if not seia_id:
        return None
    d = CARPETA / str(seia_id)
    return d if all((d / f).exists() for f in FUENTES) else None


def leer_geometria(data_js: Path) -> dict:
    texto = data_js.read_text(encoding="utf8").strip()
    if not texto.startswith("window.DATA="):
        raise FormatoArgos(f"{data_js}: se esperaba «window.DATA=...»")
    return json.loads(texto[len("window.DATA="):].rstrip(";"))


def validar(geometria: dict, sesion: dict, iteracion: dict) -> dict:
    """-> resumen de lo importado; FormatoArgos si falta algo que la interfaz usa."""
    faltan = [] if len(geometria.get("bounds", [])) == 4 else ["bounds"]
    faltan += [f"L.{k}" for k in CLAVES_L if k not in geometria.get("L", {})]
    faltan += [f"R.{k}" for k in CLAVES_R if k not in geometria.get("R", {})]
    if not isinstance(sesion.get("pasos"), list) or not sesion["pasos"]:
        faltan.append("sesion.pasos")
    for k in ("etapas", "inicio_etapa", "total", "eventos"):
        if k not in iteracion:
            faltan.append(f"iteracion.{k}")
    if faltan:
        raise FormatoArgos("faltan claves que usa la interfaz: " + ", ".join(faltan))
    if len(iteracion["etapas"]) != len(iteracion["inicio_etapa"]):
        raise FormatoArgos("iteracion: etapas e inicio_etapa no tienen el mismo largo")
    hallazgos = [h for p in sesion["pasos"] for h in p.get("hallazgos", [])]
    return {"pasos": len(sesion["pasos"]), "hallazgos": len(hallazgos), "eventos": len(iteracion["eventos"]),
            "etapas": iteracion["etapas"], "total_s": iteracion["total"],
            "cifras": {k: geometria["R"][k] for k in ("eia_min_d", "d_ad_eia", "ha_eia", "ha_ad", "tramo")}
            | {"best_d": geometria["R"]["best"]["d"], "best_max": max(geometria["R"]["best"]["y"])}}


def commit(repo: Path) -> str:
    r = subprocess.run(["git", "-C", str(repo), "log", "-1", "--format=%H %ci %an"], capture_output=True, text=True,
                       check=False)
    return r.stdout.strip() or "sin git"


def importar(repo: Path, seia_id: str = "2161730166") -> Path:
    repo = Path(repo)
    for f in FUENTES.values():
        if not (repo / f).exists():
            raise FormatoArgos(f"no está {f} en {repo}")
    geometria = leer_geometria(repo / FUENTES["geometria.json"])
    sesion = json.loads((repo / FUENTES["sesion.json"]).read_text(encoding="utf8"))
    iteracion = json.loads((repo / FUENTES["iteracion.json"]).read_text(encoding="utf8"))
    resumen = validar(geometria, sesion, iteracion)
    destino = CARPETA / str(seia_id)
    destino.mkdir(parents=True, exist_ok=True)
    for nombre, datos in (("geometria.json", geometria), ("sesion.json", sesion), ("iteracion.json", iteracion)):
        (destino / nombre).write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    (destino / "PROCEDENCIA.md").write_text(f"""# Procedencia: mapa e iteración de Penco para el expediente {seia_id}

Importado el {datetime.now():%Y-%m-%d %H:%M} con `python -m marlos argos importar` desde la demo de Octavio Aguila,
repositorio `octavioaguila/hack-infra-gato-andino` (privado), commit {commit(repo)}.

| Archivo | Origen en la demo |
|---|---|
""" + "".join(f"| `{k}` | `{v}` |\n" for k, v in FUENTES.items()) + f"""
**Qué es real y qué es simulado** (según el README de la demo): real la geometría (cartografía pública del expediente)
y las cifras ({resumen['cifras']['eia_min_d']} m; {resumen['cifras']['d_ad_eia']} m al rodal C159;
{resumen['cifras']['ha_eia']} a {resumen['cifras']['ha_ad']} ha; propuesta de máximo {resumen['cifras']['best_max']} m
que deja el camino a {resumen['cifras']['best_d']} m; tramo de {resumen['cifras']['tramo']} m) y los textos citados;
simulados la ronda ICSARA, las respuestas de la iteración (`iteracion.json` es un mock) y algunas reglas DGA.

No se copian las fuentes, los logos ni el código de la demo: Argos dibuja el mapa y la iteración con su propio sistema
de diseño. Resumen de la importación: {resumen['pasos']} pasos, {resumen['hallazgos']} hallazgos,
{resumen['eventos']} eventos en {resumen['total_s']} s ({', '.join(resumen['etapas'])}).
""", encoding="utf8")
    return destino
