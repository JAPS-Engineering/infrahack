"""CLI de Marlos (equivalente a la API).

  python -m marlos proyecto --seia 2149563100 [--no-ciego]       proyecto desde un expediente ya descargado
  python -m marlos proyecto --pdf a.pdf b.zip --nombre "Mina X" [--sector Mineria --region "Región de ..."]
"""
import argparse
import json

from . import ingesta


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
    a = ap.parse_args(argv)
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
