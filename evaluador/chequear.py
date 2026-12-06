"""Chequeo determinista de reglas sobre los datos del proyecto (paso 2 del ciclo).

Puntaje de cumplimiento (Wu, Nousias y Borrmann, 2025): ``s = λ·|v − v*| / |v*|``, con λ = +1 si cumple
y −1 si falla. Positivo cumple, negativo falla y la magnitud dice por cuánto. Mismo input, mismo veredicto:
aquí no hay LLM.
"""
from __future__ import annotations

import operator
import unicodedata
from collections.abc import Callable, Iterable

from .esquemas import Campo, Estado, Fuente, Proyecto, Regla, Resultado, numero, slug

OPS: dict[str, Callable[[float, float], bool]] = {
    ">=": operator.ge, ">": operator.gt, "<=": operator.le, "<": operator.lt,
    "==": lambda a, b: abs(a - b) <= 1e-9 * max(1.0, abs(b)), "!=": lambda a, b: abs(a - b) > 1e-9 * max(1.0, abs(b)),
}
ORDEN_ESTADO: dict[str, int] = {"falla": 0, "falta_dato": 1, "requiere_juicio": 2, "cumple": 3, "no_aplica": 4}
PESO_GRAVEDAD: dict[str, int] = {"alta": 0, "media": 1, "baja": 2}


def puntaje(v: float, umbral: float, comparador: str) -> float:
    """s_r(x) = λ·|v − v*|/|v*| (si v* = 0, la diferencia absoluta)."""
    cumple = OPS[comparador](v, umbral)
    mag = abs(v - umbral) / abs(umbral) if umbral else abs(v - umbral)
    return mag if cumple else -mag


def _fuentes(campos: Iterable[Campo]) -> list[Fuente]:
    return [c.fuente for c in campos if c.fuente is not None]


def _texto(v: object) -> str:
    s = unicodedata.normalize("NFKD", str(v)).encode("ascii", "ignore").decode().lower()
    return " ".join(s.split())


def _verdadero(v: object) -> bool | None:
    if isinstance(v, bool):
        return v
    t = _texto(v)
    if t in ("si", "true", "presente", "incluye", "1"):
        return True
    if t in ("no", "false", "ausente", "0"):
        return False
    return None


def aplica(regla: Regla, x: Proyecto) -> bool:
    """Una regla condicionada aplica solo si x demuestra (con fuente) que la condición se cumple.

    Sin evidencia de la condición no se pregunta: preguntar por obras o actividades que el proyecto no tiene
    (disuasores de vuelo, líneas de alta tensión) es ruido, no una observación.
    """
    if not regla.aplica_si:
        return True
    vals = [_verdadero(c.valor) for c in x.con_valor(regla.aplica_si)]
    return any(v is True for v in vals)


def umbral_de(regla: Regla, x: Proyecto) -> tuple[float | None, list[Fuente]]:
    if isinstance(regla.valor, str) and regla.valor.startswith("@"):
        campos = x.con_valor(slug(regla.valor[1:]))
        nums = [n for c in campos if (n := numero(c.valor)) is not None]
        if not nums:
            return None, []
        # Compromiso más exigente que aparezca en los documentos (el revisor usa el más conservador).
        exigente = max(nums) if regla.comparador in (">=", ">") else min(nums)
        return exigente, _fuentes(campos)
    return numero(regla.valor), []


def chequear_cuantitativa(regla: Regla, x: Proyecto) -> Resultado:
    umbral, f_umbral = umbral_de(regla, x)
    if umbral is None:
        return Resultado(regla.id, "falta_dato", detalle=f"no hay umbral {regla.valor}")
    campos = [(c, n) for c in x.con_valor(regla.atributo) if (n := numero(c.valor)) is not None]
    if not campos:
        return Resultado(regla.id, "falta_dato", umbral=umbral, detalle=f"no se encontró {regla.atributo}")
    # Cada aparición (obra, punto) se chequea; manda la peor.
    peor, v = min(campos, key=lambda cn: puntaje(cn[1], umbral, regla.comparador))
    s = puntaje(v, umbral, regla.comparador)
    estado: Estado = "cumple" if OPS[regla.comparador](v, umbral) else "falla"
    return Resultado(regla.id, estado, s, v, umbral, f"{peor.sujeto or regla.sujeto}: {v} {regla.unidad} "
                     f"{regla.comparador} {umbral}", _fuentes([peor]) + f_umbral)


def chequear_contenido(regla: Regla, x: Proyecto) -> Resultado:
    campos = x.con_valor(regla.atributo)
    presentes = [c for c in campos if _verdadero(c.valor) is not False]
    if presentes:
        return Resultado(regla.id, "cumple", 1.0, True, True, "presente", _fuentes(presentes))
    if campos:  # el documento dice explícitamente que no lo trae
        return Resultado(regla.id, "falla", -1.0, False, True, "el documento declara que no lo incluye",
                         _fuentes(campos))
    return Resultado(regla.id, "falla", -1.0, None, True, f"no se encontró {regla.atributo} en el documento")


def chequear_consistencia(regla: Regla, x: Proyecto) -> Resultado:
    campos = x.con_valor(regla.atributo)
    if not campos:
        return Resultado(regla.id, "falta_dato", detalle=f"no se encontró {regla.atributo}")
    docs = {(c.fuente.doc if c.fuente else "", c.version) for c in campos}
    if len(docs) < 2:
        return Resultado(regla.id, "cumple", regla.tolerancia, campos[0].valor, None,
                         "una sola fuente, nada que contrastar", _fuentes(campos))
    nums = [(c, n) for c in campos if (n := numero(c.valor)) is not None]
    if len(nums) == len(campos):
        vals = [n for _, n in nums]
        ref = max(abs(v) for v in vals) or 1.0
        dif = (max(vals) - min(vals)) / ref
        if dif <= regla.tolerancia:
            return Resultado(regla.id, "cumple", regla.tolerancia - dif, max(vals), min(vals),
                             f"diferencia relativa {dif:.3f} ≤ {regla.tolerancia}", _fuentes(campos))
        alto = max(nums, key=lambda cn: cn[1])[0]
        bajo = min(nums, key=lambda cn: cn[1])[0]
        return Resultado(regla.id, "falla", -dif, max(vals), min(vals),
                         f"{max(vals)} {regla.unidad} frente a {min(vals)} {regla.unidad} "
                         f"(diferencia relativa {dif:.3f})", _fuentes([alto, bajo]))
    textos = {_texto(c.valor) for c in campos}
    if len(textos) == 1:
        return Resultado(regla.id, "cumple", regla.tolerancia, campos[0].valor, None, "coinciden", _fuentes(campos))
    return Resultado(regla.id, "falla", -1.0, " | ".join(sorted(textos)), None, "valores distintos entre documentos",
                     _fuentes(campos))


def chequear(regla: Regla, x: Proyecto) -> Resultado:
    if not aplica(regla, x):
        return Resultado(regla.id, "no_aplica", detalle=f"{regla.aplica_si}: no demostrado en el documento")
    if regla.tipo == "criterio":
        return Resultado(regla.id, "requiere_juicio", detalle=regla.pregunta)
    if regla.tipo == "cuantitativa":
        return chequear_cuantitativa(regla, x)
    if regla.tipo == "contenido":
        return chequear_contenido(regla, x)
    return chequear_consistencia(regla, x)


def chequear_todas(reglas: list[Regla], x: Proyecto) -> list[Resultado]:
    """Re-chequea TODAS las reglas (regla 4 del método: arreglar una puede romper otra)."""
    return [chequear(r, x) for r in sorted(reglas, key=lambda r: r.id)]


def orden_gravedad(reglas: dict[str, Regla]) -> Callable[[Resultado], tuple[int, int, float, str]]:
    def clave(r: Resultado) -> tuple[int, int, float, str]:
        g = PESO_GRAVEDAD.get(reglas[r.regla].gravedad, 1) if r.regla in reglas else 1
        return ORDEN_ESTADO[r.estado], g, -(abs(r.s) if r.s is not None else 0.0), r.regla
    return clave


# ---------------------------------------------------------------- línea de base conservadora

def linea_base_conservadora(versiones: dict[str, float]) -> tuple[float, str]:
    """B* para una magnitud protegida (p. ej. superficie de bosque nativo): la mayor entre versiones."""
    if not versiones:
        raise ValueError("sin versiones")
    v, nombre = max((val, k) for k, val in versiones.items())
    return v, nombre


def cambio_sin_evidencia(antes: float, despues: float, muestreo_nuevo: bool, tolerancia: float = 0.0) -> bool:
    """True si la línea de base se achicó sin muestreo nuevo que lo respalde (el «arreglo» trampa)."""
    return despues < antes * (1 - tolerancia) and not muestreo_nuevo
