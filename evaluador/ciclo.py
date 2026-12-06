"""Ciclo de evaluación simulada: reglas -> x -> chequeo -> ICSARA -> (Adenda -> re-chequeo -> ICSARA 2).

Uso:
  python3 -m evaluador.ciclo --entidad SAG --reglas reglas/cardenilla/SAG.json \
      --docs prueba/loo_2149563100/eia --salida salida/metodo/cardenilla [--adenda DIR] [--con-juicio]
Registro por iteración en <salida>/ciclo.jsonl (regla, estado, s, valor, umbral, cita, antes y después).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import time
from pathlib import Path

from . import extraer_x, icsara
from .adenda import combinar
from .chequear import chequear_todas
from .esquemas import Proyecto, Regla, Resultado
from .llm import USO
from .reglas import cargar as cargar_reglas


def docs_de(rutas: list[str]) -> list[Path]:
    return [q for d in rutas for q in (sorted(Path(d).glob("*.txt")) if Path(d).is_dir() else [Path(d)])]


def obtener_x(reglas: list[Regla], docs: list[Path], ruta: Path, version: str, rehacer: bool,
              confirmar: bool = True) -> Proyecto:
    if ruta.exists() and not rehacer:
        x = extraer_x.cargar(ruta)
    else:
        x, stats = extraer_x.extraer(reglas, docs, version)
        extraer_x.guardar(x, stats, ruta)
        print(f"  x ({version}): {stats}", flush=True)
    if not confirmar:
        return x
    ruta2 = ruta.with_name(ruta.stem + "_confirmado.json")
    if ruta2.exists() and not rehacer:
        return extraer_x.cargar(ruta2)
    x, st2 = extraer_x.confirmar_ausencias(reglas, docs, x, version)
    extraer_x.guardar(x, st2, ruta2)
    print(f"  confirmación de ausencias ({version}): {st2}", flush=True)
    return x


def resumen(resultados: list[Resultado]) -> dict[str, int]:
    out: dict[str, int] = {}
    for r in resultados:
        out[r.estado] = out.get(r.estado, 0) + 1
    return dict(sorted(out.items()))


def huella(resultados: list[Resultado]) -> str:
    return hashlib.sha256(json.dumps([r.a_dict() for r in resultados], ensure_ascii=False,
                                     sort_keys=True, default=str).encode()).hexdigest()[:16]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--entidad", required=True)
    ap.add_argument("--reglas", nargs="+", required=True)
    ap.add_argument("--docs", nargs="+", required=True)
    ap.add_argument("--salida", required=True)
    ap.add_argument("--adenda", nargs="*", default=[])
    ap.add_argument("--con-juicio", action="store_true", help="incluir reglas de criterio como preguntas")
    ap.add_argument("--rehacer", action="store_true", help="volver a extraer x aunque exista")
    ap.add_argument("--sin-redaccion", action="store_true", help="no llamar al LLM para redactar")
    ap.add_argument("--sin-confirmar", action="store_true", help="v1: sin segunda pasada sobre ausencias")
    a = ap.parse_args()
    t0 = time.time()
    out = Path(a.salida)
    out.mkdir(parents=True, exist_ok=True)
    reglas = [r for p in a.reglas for r in cargar_reglas(Path(p))]
    docs = docs_de(a.docs)
    x = obtener_x(reglas, docs, out / "x_eia.json", "eia", a.rehacer, not a.sin_confirmar)
    registro = []
    r1 = chequear_todas(reglas, x)
    registro.append({"iteracion": 1, "etapa": "ingreso", "huella": huella(r1), "resumen": resumen(r1),
                     "resultados": [r.a_dict() for r in r1]})
    print(f"ronda 1: {resumen(r1)}  huella {huella(r1)}", flush=True)
    sel = icsara.seleccionar(reglas, r1, a.con_juicio)
    nombres = ", ".join(sorted({d.stem for d in docs}))[:300]
    filas = icsara.redactar(a.entidad, reglas, sel, nombres, "REGLAS", not a.sin_redaccion)
    icsara.escribir(filas, out / "icsara_r1.jsonl")
    if a.adenda:
        xa = obtener_x(reglas, docs_de(a.adenda), out / "x_adenda.json", "adenda", a.rehacer, not a.sin_confirmar)
        x2, marcas = combinar(x, xa, reglas)
        r2 = chequear_todas(reglas, x2) + marcas
        antes = {r.regla: r for r in r1}
        cambios = [{"regla": r.regla, "antes": antes[r.regla].estado if r.regla in antes else None,
                    "s_antes": antes[r.regla].s if r.regla in antes else None, "despues": r.estado, "s_despues": r.s}
                   for r in r2 if r.regla not in antes or antes[r.regla].estado != r.estado]
        registro.append({"iteracion": 2, "etapa": "adenda", "huella": huella(r2), "resumen": resumen(r2),
                         "cambios": cambios, "resultados": [r.a_dict() for r in r2]})
        print(f"ronda 2: {resumen(r2)}  ({len(cambios)} cambios)", flush=True)
        reglas2 = reglas + [Regla(id=m.regla, servicio=a.entidad, tipo="consistencia", atributo=m.regla.lower(),
                                  pregunta="justificar con muestreo nuevo la reducción de la línea de base",
                                  capitulo_icsara="linea_base", gravedad="alta") for m in marcas]
        sel2 = icsara.seleccionar(reglas2, r2, a.con_juicio)
        icsara.escribir(icsara.redactar(a.entidad, reglas2, sel2, "Adenda", "REGLAS_R2", not a.sin_redaccion), out / "icsara_r2.jsonl")
    with open(out / "ciclo.jsonl", "w", encoding="utf8") as fh:
        for it in registro:
            fh.write(json.dumps(it, ensure_ascii=False, default=str) + "\n")
    (out / "uso.json").write_text(json.dumps({**USO, "segundos_total": round(time.time() - t0, 1)}, indent=1))
    print(f"listo en {time.time() - t0:.0f}s -> {out}  uso LLM {USO}")


if __name__ == "__main__":
    main()
