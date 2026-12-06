"""Arma un caso de contraste a ciegas: verdad (oficios reales) + salidas anonimizadas de cada método.

El juez ve «método A», «método B»… sin saber cuál es cuál; la clave queda en ``clave.json`` (que el juez
no debe abrir). Se quitan los campos que delatan el método (regla, s, estado, ítem del perfil, confianza).

Uso:
  python3 -m contraste.preparar cardenilla
"""
from __future__ import annotations

import hashlib
import json
import random
import shutil
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DESTINO = ROOT / "prueba" / "contraste"
CAMPOS = ("capitulo_icsara", "componente", "gravedad", "tipo", "observacion", "evidencia")


@dataclass
class Caso:
    nombre: str
    proyecto: str
    id_exp: str
    entidades: list[str]
    real_r1: list[Path]  # jsonl de filas reales (verdad)
    oficios_r1: list[Path]
    oficios_r2: list[Path]
    eia: list[Path]
    metodos: dict[str, list[Path]] = field(default_factory=dict)  # nombre real -> jsonl/json de salida


def _obs(id_exp: str, ronda: str, ent: str, ext: str = "jsonl") -> list[Path]:
    base = ROOT / "data" / ("obs" if ext == "jsonl" else "text") / id_exp
    return sorted(base.glob(f"r{ronda}_OBSERVACIONES_*{ent}*.{ext}"))


def casos() -> dict[str, Caso]:
    loo = ROOT / "prueba" / "loo_2149563100"
    alc = ROOT / "prueba" / "alcaparrosa_SERNAGEOMIN"
    met = ROOT / "salida" / "metodo"
    return {
        "cardenilla": Caso(
            "cardenilla", "Cierre Operacional Mina Cardenilla", "2149563100", ["SAG"],
            [loo / "real" / "SAG_r1_filas.jsonl"], [loo / "real" / "SAG_r1_oficio.txt"],
            [loo / "real" / "SAG_r2_oficio.txt"], [loo / "eia"],
            {"reglas": [met / "cardenilla" / "icsara_r1.jsonl"],
             "revisor_claude": [loo / "sim_claude_todas.jsonl"],
             "revisor_inkling": [loo / "inkling" / "revision_SAG.json"]}),
        "alcaparrosa": Caso(
            "alcaparrosa", "Continuidad Operacional Mina Alcaparrosa", "2132353190", ["SERNAGEOMIN"],
            [alc / "real" / "SERNAGEOMIN_r1_filas.jsonl"], [alc / "real" / "SERNAGEOMIN_r1_oficio.txt"],
            [alc / "real" / "SERNAGEOMIN_r2_oficio.txt"], [alc / "eia"],
            {"reglas": [met / "alcaparrosa" / "icsara_r1.jsonl"],
             "revisor_claude": [alc / "oficio_simulado.jsonl"]}),
        "penco": Caso(
            "penco", "Extracción de Arcillas para Concentrado de Tierras Raras (Penco)", "2161730166", ["CONAF", "DGA"],
            _obs("2161730166", "1", "CONAF") + _obs("2161730166", "1", "DGA"),
            _obs("2161730166", "1", "CONAF", "txt") + _obs("2161730166", "1", "DGA", "txt"),
            _obs("2161730166", "2", "CONAF", "txt") + _obs("2161730166", "2", "DGA", "txt"),
            [ROOT / "prueba" / "penco" / "eia_CONAF", ROOT / "prueba" / "penco" / "eia_DGA"],
            {"reglas": [met / "penco_CONAF" / "icsara_r1.jsonl", met / "penco_DGA" / "icsara_r1.jsonl"],
             "reglas_geo": [met / "penco_CONAF" / "icsara_r1.jsonl", met / "penco_DGA" / "icsara_r1.jsonl",
                            met / "penco_geo" / "icsara_r1.jsonl"],
             "revisor_claude": [ROOT / "prueba" / "penco" / "revisor_CONAF.json",
                                ROOT / "prueba" / "penco" / "revisor_DGA.json"]}),
    }


def leer_salida(p: Path) -> list[dict[str, Any]]:
    if not p.exists():
        raise FileNotFoundError(p)
    if p.suffix == ".json":
        d = json.loads(p.read_text(encoding="utf8"))
        return list(d if isinstance(d, list) else d.get("observaciones", []))
    return [json.loads(l) for l in p.read_text(encoding="utf8").splitlines() if l.strip()]


def anonimizar(filas: list[dict[str, Any]], letra: str) -> list[dict[str, Any]]:
    return [{"id": f"{letra}{n}", **{k: f.get(k, "") for k in CAMPOS}} for n, f in enumerate(filas, 1)]


def preparar(c: Caso) -> Path:
    out = DESTINO / c.nombre
    for sub in ("real", "metodos"):
        (out / sub).mkdir(parents=True, exist_ok=True)
    filas_reales = [json.loads(l) for p in c.real_r1 for l in p.read_text(encoding="utf8").splitlines() if l.strip()]
    with open(out / "real" / "r1_filas.jsonl", "w", encoding="utf8") as fh:
        for n, f in enumerate(filas_reales, 1):
            fh.write(json.dumps({"R": f"R{n}", "organismo": f.get("organismo_norm", ""), "num_obs": f.get("num_obs", ""),
                                 "capitulo_icsara": f.get("capitulo_icsara", ""), "componente": f.get("componente", ""),
                                 "resumen": f.get("resumen", ""), "cita": f.get("cita", "")}, ensure_ascii=False) + "\n")
    for etiqueta, lista in (("r1", c.oficios_r1), ("r2", c.oficios_r2)):
        for p in lista:
            shutil.copyfile(p, out / "real" / f"{etiqueta}__{p.name}")
    nombres = sorted(c.metodos)
    random.Random(int(hashlib.sha256(c.nombre.encode()).hexdigest(), 16)).shuffle(nombres)
    clave = {}
    for letra, nombre in zip("ABCDE", nombres, strict=False):
        filas = [f for p in c.metodos[nombre] for f in leer_salida(p)]
        anon = anonimizar(filas, letra)
        (out / "metodos" / f"{letra}.jsonl").write_text(
            "".join(json.dumps(f, ensure_ascii=False) + "\n" for f in anon), encoding="utf8")
        clave[letra] = {"metodo": nombre, "observaciones": len(anon)}
    (out / "clave.json").write_text(json.dumps(clave, ensure_ascii=False, indent=1), encoding="utf8")
    (out / "caso.json").write_text(json.dumps({
        "proyecto": c.proyecto, "id_expediente": c.id_exp, "entidades": c.entidades, "n_real_r1": len(filas_reales),
        "eia": [str(p.relative_to(ROOT)) for p in c.eia], "metodos": sorted(clave)}, ensure_ascii=False, indent=1))
    plantilla = (ROOT / "contraste" / "brief_juez.md").read_text(encoding="utf8")
    (out / "brief_juez.md").write_text(plantilla.format(
        proyecto=c.proyecto, entidades=" y ".join(c.entidades), dir=out, n=len(filas_reales),
        eia=", ".join(f"`{p}`" for p in c.eia)), encoding="utf8")
    print(f"{c.nombre}: {len(filas_reales)} filas reales; métodos {[(k, v['observaciones']) for k, v in clave.items()]}")
    return out


def main() -> None:
    todos = casos()
    for nombre in sys.argv[1:] or list(todos):
        preparar(todos[nombre])


if __name__ == "__main__":
    main()
