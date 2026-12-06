"""Adenda simulada: la respuesta del titular (Adenda real) reemplaza datos de x y se re-chequea TODO.

Reglas del método aplicadas aquí:
- un dato que la Adenda vuelve a informar reemplaza al del EIA (es el diseño vigente);
- una magnitud de línea de base protegida (``Regla.linea_base``) que la Adenda achica sin muestreo nuevo
  no se acepta: se sigue midiendo contra B* (la versión más conservadora) y se marca el cambio.
"""
from __future__ import annotations

from .chequear import cambio_sin_evidencia
from .esquemas import Campo, Proyecto, Regla, Resultado, numero, slug


def muestreo_nuevo(x_adenda: Proyecto, atributo: str) -> bool:
    campos = x_adenda.con_valor(f"muestreo_nuevo_{slug(atributo)}")
    return any(str(c.valor).strip().lower() in ("true", "si", "sí", "1") or c.valor is True for c in campos)


def combinar(x_eia: Proyecto, x_adenda: Proyecto, reglas: list[Regla]) -> tuple[Proyecto, list[Resultado]]:
    protegidos = {r.atributo: r for r in reglas if r.linea_base}
    nuevos = {c.atributo for c in x_adenda.campos if c.valor is not None}
    x = Proyecto([c for c in x_eia.campos if c.atributo not in nuevos or c.atributo in protegidos])
    marcas: list[Resultado] = []
    for c in x_adenda.campos:
        if c.atributo not in protegidos:
            x.agregar(c)
            continue
        antes = [n for e in x_eia.con_valor(c.atributo) if (n := numero(e.valor)) is not None]
        despues = numero(c.valor)
        if antes and despues is not None and cambio_sin_evidencia(max(antes), despues, muestreo_nuevo(x_adenda, c.atributo)):
            r = protegidos[c.atributo]
            marcas.append(Resultado(f"{r.id}-LB", "falla", -(max(antes) - despues) / max(antes), despues, max(antes),
                                    f"la Adenda reduce {c.atributo} de {max(antes)} a {despues} {r.unidad} sin muestreo "
                                    f"nuevo; se mantiene B* = {max(antes)}", [f for f in [c.fuente] if f]))
            continue  # no se acepta: x conserva el valor del EIA (B*)
        x.agregar(Campo(**{**c.__dict__}))
    return x, marcas
