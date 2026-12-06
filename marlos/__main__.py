"""CLI de Argos (equivalente a la API; el paquete sigue llamándose marlos).

  python -m marlos proyecto --seia 2149563100 [--no-ciego]       proyecto desde un expediente ya descargado
  python -m marlos proyecto --pdf a.pdf b.zip --nombre "Mina X" [--sector Mineria --region "Región de ..."]
  python -m marlos revisar seia-2149563100 [--motor inkling|falso] [--organismos SAG DGA ...] [--tope-grupos N]
  python -m marlos evaluar seia-2149563100 [CORRIDA]                   comparar con lo real (solo a ciegas)
  python -m marlos argos importar <repo-demo> [--proyecto 2161730166]    datos del mapa y la iteración (Penco)
  python -m marlos servidor [--puerto 8770]                            API y SSE (y la app si está compilada)
"""
import argparse
import json

from . import ingesta
from .motores import MOTORES


def main(argv=None):
    ap = argparse.ArgumentParser(prog="python -m marlos", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("proyecto", help="crear un proyecto e ingerir su EIA")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--seia", help="id de un expediente con el EIA ya descargado en data/eia/<id>")
    g.add_argument("--pdf", nargs="+", help="PDFs o ZIP del EIA")
    p.add_argument("--nombre", default="")
    p.add_argument("--no-ciego", action="store_true", help="con --seia: no ocultar oficios ni ICSARA reales")
    p.add_argument("--sector", default="")
    p.add_argument("--region", default="")
    r = sub.add_parser("revisar", help="revisar un proyecto con agentes por organismo y generar el ICSARA")
    r.add_argument("proyecto", help="id del proyecto (p. ej. seia-2149563100)")
    r.add_argument("--motor", default="inkling", choices=MOTORES)
    r.add_argument("--organismos", nargs="+", help="por defecto, los sugeridos")
    r.add_argument("--tope-grupos", type=int, help="máximo de grupos por organismo (corridas de prueba)")
    g = sub.add_parser("argos", help="importar el mapa y la iteración de Penco desde la demo hack-infra-gato-andino")
    g.add_argument("accion", choices=["importar"])
    g.add_argument("repo", help="carpeta del repo de la demo (hack-infra-gato-andino)")
    g.add_argument("--proyecto", default="2161730166", help="id del expediente del SEIA")
    s = sub.add_parser("servidor", help="API y SSE de Argos en http://127.0.0.1:8770")
    s.add_argument("--puerto", type=int, default=8770)
    v = sub.add_parser("evaluar", help="comparar el oficio simulado de cada organismo con el real (a ciegas)")
    v.add_argument("proyecto")
    v.add_argument("corrida", nargs="?", help="por defecto, la última")
    v.add_argument("--juez", choices=("inkling", "claude"), default="inkling",
                   help="modelo que juzga; con claude el resultado va a evaluacion-claude/")
    a = ap.parse_args(argv)
    if a.cmd == "argos":
        from pathlib import Path

        from .argos import importar
        destino = importar(Path(a.repo), a.proyecto)
        print(f"Mapa e iteración importados en {destino}")
        print((destino / "PROCEDENCIA.md").read_text(encoding="utf8"))
        return 0
    if a.cmd == "servidor":
        import uvicorn

        from infrahack.extraer_api import cargar_env

        from .app import app
        cargar_env()
        uvicorn.run(app, host="127.0.0.1", port=a.puerto)
        return 0
    if a.cmd == "evaluar":
        from infrahack.extraer_api import cargar_env

        from . import SALIDA
        from .evaluar import evaluar
        cargar_env()
        base = SALIDA / a.proyecto
        info = json.loads((base / "proyecto.json").read_text(encoding="utf8"))
        if not info.get("ciego"):
            raise SystemExit("la evaluación solo aplica a proyectos creados a ciegas por id del SEIA")
        carpeta = base / "corridas" / (a.corrida or sorted(p.name for p in (base / "corridas").iterdir())[-1])
        import os
        os.environ["LLM_BACKEND"] = a.juez
        nombre = "evaluacion" if a.juez == "inkling" else f"evaluacion-{a.juez}"
        print(json.dumps(evaluar(carpeta, info, nombre=nombre), ensure_ascii=False, indent=1))
        return 0
    if a.cmd == "revisar":
        from infrahack.extraer_api import cargar_env

        from .corrida import ejecutar
        cargar_env()
        carpeta = ejecutar(a.proyecto, a.motor, a.organismos, a.tope_grupos)
        print(json.dumps(json.loads((carpeta / "corrida.json").read_text(encoding="utf8")), ensure_ascii=False, indent=1))
        return 0
    if a.cmd == "proyecto":
        meta = {k: v for k, v in (("sector", a.sector), ("region", a.region)) if v}
        base = ingesta.crear(seia_id=a.seia, archivos=a.pdf, nombre=a.nombre, ciego=not a.no_ciego, meta=meta)
        info = json.loads((base / "proyecto.json").read_text(encoding="utf8"))
        sugeridos = [o for o in json.loads((base / "organismos.json").read_text(encoding="utf8")) if o["sugerido"]]
        print(json.dumps({"proyecto": info["id"], "ciego": info["ciego"], **info["resumen"],
                          "organismos": [f"{o['entidad']} ({o['puntaje']:.2f})" for o in sugeridos]},
                         ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
