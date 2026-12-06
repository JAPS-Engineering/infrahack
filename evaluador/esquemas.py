"""Esquemas del evaluador: reglas, datos del proyecto (x) y resultados del chequeo.

Todo lo que entra desde un LLM pasa por ``Regla.desde_dict`` o ``Campo.desde_dict``, que validan tipos
y valores permitidos. Lo que no valida se descarta con un motivo, nunca se adivina.
"""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass, field
from typing import Any, Literal

TipoRegla = Literal["cuantitativa", "contenido", "consistencia", "criterio"]
Estado = Literal["cumple", "falla", "falta_dato", "requiere_juicio", "no_aplica"]
TIPOS: tuple[str, ...] = ("cuantitativa", "contenido", "consistencia", "criterio")
COMPARADORES: tuple[str, ...] = (">=", ">", "<=", "<", "==", "!=")
GRAVEDADES: tuple[str, ...] = ("alta", "media", "baja")
Valor = float | str | bool | None


class EsquemaInvalido(ValueError):
    """Un objeto (normalmente propuesto por el LLM) no cumple el esquema."""


def slug(s: str) -> str:
    """Identificador estable de un atributo: minúsculas, sin tildes ni símbolos."""
    import unicodedata

    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def numero(v: Any) -> float | None:
    """Convierte '30,9 m', '1.234,5' o 16 en float; None si no es un número."""
    if isinstance(v, bool) or v is None:
        return None
    if isinstance(v, int | float):
        return float(v)
    m = re.search(r"-?\d[\d.,]*", str(v))
    if not m:
        return None
    t = m.group(0)
    if "," in t and "." in t:  # 1.234,5 -> 1234.5
        t = t.replace(".", "").replace(",", ".")
    elif "," in t:
        t = t.replace(",", ".")
    elif t.count(".") > 1:  # 1.234.567
        t = t.replace(".", "")
    try:
        return float(t)
    except ValueError:
        return None


@dataclass(frozen=True)
class Fuente:
    doc: str
    pagina: int | None
    cita: str

    @staticmethod
    def desde_dict(d: dict[str, Any] | None) -> Fuente | None:
        if not d or not str(d.get("doc", "")).strip() or not str(d.get("cita", "")).strip():
            return None
        pag = d.get("pagina")
        return Fuente(str(d["doc"]), int(str(pag)) if str(pag).isdigit() else None, str(d["cita"]).strip())


@dataclass
class Campo:
    """Un dato del proyecto con su fuente. Sin fuente verificada, ``valor`` es None."""

    atributo: str
    sujeto: str
    valor: Valor
    unidad: str = ""
    fuente: Fuente | None = None
    version: str = "eia"
    ilustrativo: bool = False

    @staticmethod
    def desde_dict(d: dict[str, Any]) -> Campo:
        if not d.get("atributo"):
            raise EsquemaInvalido("campo sin atributo")
        fuente = Fuente.desde_dict(d.get("fuente"))
        valor = d.get("valor") if fuente else None
        return Campo(slug(str(d["atributo"])), str(d.get("sujeto", "")), valor, str(d.get("unidad", "")),
                     fuente, str(d.get("version", "eia")), bool(d.get("ilustrativo", False)))

    def a_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class Regla:
    id: str
    servicio: str
    tipo: TipoRegla
    atributo: str
    sujeto: str = ""
    comparador: str = ""
    valor: Valor = None  # número, o "@atributo" para tomar el umbral de x (compromiso entre documentos)
    unidad: str = ""
    tolerancia: float = 0.02  # consistencia: diferencia relativa aceptada
    aplica_si: str = ""  # atributo booleano de x; False con fuente -> no_aplica
    linea_base: bool = False  # magnitud protegida: se mide contra la versión más conservadora (B*)
    pregunta: str = ""
    capitulo_icsara: str = "otro"
    componente: str = "general"
    gravedad: str = "media"
    consecuencia: str = ""
    fuente: list[str] = field(default_factory=list)
    precedentes: list[str] = field(default_factory=list)  # "id_expediente:archivo:num_obs"
    aprobada: bool = False
    origen: str = "llm"  # llm | manual | demo

    @staticmethod
    def desde_dict(d: dict[str, Any]) -> Regla:
        tipo = str(d.get("tipo", "")).strip()
        if tipo not in TIPOS:
            raise EsquemaInvalido(f"tipo inválido: {tipo!r}")
        if not d.get("id") or not d.get("atributo"):
            raise EsquemaInvalido("regla sin id o sin atributo")
        comp = str(d.get("comparador", "") or "").strip()
        valor = d.get("valor")
        if tipo == "cuantitativa":
            if comp not in COMPARADORES:
                raise EsquemaInvalido(f"comparador inválido: {comp!r}")
            if not (isinstance(valor, str) and valor.startswith("@")) and numero(valor) is None:
                raise EsquemaInvalido("regla cuantitativa sin umbral numérico")
            if not (isinstance(valor, str) and valor.startswith("@")):
                valor = numero(valor)
        grav = str(d.get("gravedad", "media"))
        return Regla(
            id=str(d["id"]), servicio=str(d.get("servicio", "")), tipo=tipo,  # type: ignore[arg-type]
            atributo=slug(str(d["atributo"])), sujeto=str(d.get("sujeto", "")), comparador=comp, valor=valor,
            unidad=str(d.get("unidad", "")), tolerancia=float(d.get("tolerancia", 0.02) or 0.02),
            aplica_si=slug(str(d.get("aplica_si", "") or "")), linea_base=bool(d.get("linea_base", False)),
            pregunta=str(d.get("pregunta", "")),
            capitulo_icsara=str(d.get("capitulo_icsara", "otro")), componente=str(d.get("componente", "general")),
            gravedad=grav if grav in GRAVEDADES else "media", consecuencia=str(d.get("consecuencia", "")),
            fuente=[str(x) for x in d.get("fuente", []) or []],
            precedentes=[str(x) for x in d.get("precedentes", []) or []],
            aprobada=bool(d.get("aprobada", False)), origen=str(d.get("origen", "llm")),
        )

    def a_dict(self) -> dict[str, Any]:
        return asdict(self)

    def atributos(self) -> list[str]:
        """Atributos de x que necesita la regla (el propio, el umbral referido y el de aplicabilidad)."""
        out = [self.atributo]
        if isinstance(self.valor, str) and self.valor.startswith("@"):
            out.append(slug(self.valor[1:]))
        if self.aplica_si:
            out.append(self.aplica_si)
        return out


@dataclass
class Resultado:
    regla: str
    estado: Estado
    s: float | None = None
    valor: Valor = None
    umbral: Valor = None
    detalle: str = ""
    fuentes: list[Fuente] = field(default_factory=list)

    def a_dict(self) -> dict[str, Any]:
        d = asdict(self)
        d["s"] = None if self.s is None else round(self.s, 6)
        return d


class Proyecto:
    """x: datos del proyecto indexados por atributo (puede haber varias apariciones por atributo)."""

    def __init__(self, campos: list[Campo] | None = None) -> None:
        self.campos: list[Campo] = list(campos or [])

    def de(self, atributo: str) -> list[Campo]:
        a = slug(atributo)
        return [c for c in self.campos if c.atributo == a]

    def con_valor(self, atributo: str) -> list[Campo]:
        return [c for c in self.de(atributo) if c.valor is not None and c.fuente is not None]

    def agregar(self, c: Campo) -> None:
        self.campos.append(c)

    def copiar(self) -> Proyecto:
        return Proyecto([Campo(**{**c.__dict__}) for c in self.campos])

    def a_lista(self) -> list[dict[str, Any]]:
        return [c.a_dict() for c in self.campos]

    @staticmethod
    def desde_lista(filas: list[dict[str, Any]]) -> Proyecto:
        return Proyecto([Campo.desde_dict(f) for f in filas])
