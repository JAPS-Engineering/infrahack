"""Hallazgo con esquema único (docs/marlos/diseno.md) y verificación literal de sus citas.

Una cita está verificada si su texto normalizado (sin acentos, mayúsculas ni signos) aparece en el documento; la
página es la del salto \\f donde aparece. Con citas cortadas por saltos de línea o celdas basta que el 80 % de sus
tramos de 15 caracteres esté en una misma página (criterio de verificar_obs.py).
"""
import re
import unicodedata

MIN_CITA = 25
GRAVEDADES = ("alta", "media", "baja")
TIPOS = ("omision", "insuficiencia", "inconsistencia", "metodologia", "medida", "pas")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "", s)


class Paginas:
    """Texto normalizado por documento y página, para ubicar citas."""

    def __init__(self, textos: dict[str, str]):
        self.paginas = {doc: [norm(p) for p in t.split("\f")] for doc, t in textos.items()}

    def ubicar(self, cita: str, doc: str | None = None, pagina: int | None = None) -> tuple[str, int] | None:
        c = norm(cita)
        if len(c) < MIN_CITA:
            return None
        orden = sorted(self.paginas, key=lambda d: d != doc)
        for d in orden:
            pags = self.paginas[d]
            idx = sorted(range(len(pags)), key=lambda i: (d != doc or i + 1 != pagina, i))
            for i in idx:
                if c in pags[i]:
                    return d, i + 1
        tramos = [c[k:k + 15] for k in range(0, max(1, len(c) - 14), 15)]
        for d in orden:
            for i, p in enumerate(self.paginas[d]):
                if sum(t in p for t in tramos) / len(tramos) >= 0.8:
                    return d, i + 1
        return None


def normalizar(crudo: dict, entidad: str, agente: str, grupo: str, motor: str) -> dict:
    """Lleva la salida de cualquier motor al esquema de hallazgo (sin verificar todavía)."""
    citas = crudo.get("citas") or []
    if not citas and crudo.get("evidencia"):  # motores con evidencia en texto libre: «cita» archivo.txt p. N
        for m in re.finditer(r"[«“\"]([^»”\"]{8,})[»”\"]", crudo["evidencia"]):
            doc = re.search(r"([\w.\- ]+)\.txt", crudo["evidencia"][m.end():m.end() + 160])
            pag = re.search(r"\bp(?:[áa]g(?:ina)?)?\.?\s*(\d+)", crudo["evidencia"][m.end():m.end() + 160])
            citas.append({"texto": m.group(1), "doc": doc.group(1).strip() if doc else None,
                          "pagina": int(pag.group(1)) if pag else None})
    gravedad = str(crudo.get("gravedad", "media")).lower()
    tipo = str(crudo.get("tipo", "insuficiencia")).lower()
    return {
        "entidad": entidad, "agente": agente, "grupo": grupo, "motor": motor,
        "capitulo_icsara": crudo.get("capitulo_icsara") or "otro", "componente": crudo.get("componente") or "general",
        "item_perfil": crudo.get("item_perfil") or crudo.get("item") or "", "pas": str(crudo.get("pas") or ""),
        "gravedad": gravedad if gravedad in GRAVEDADES else "media", "tipo": tipo if tipo in TIPOS else "insuficiencia",
        "observacion": (crudo.get("observacion") or "").strip(),
        "citas": [{"doc": c.get("doc"), "pagina": c.get("pagina") or c.get("pag"), "texto": (c.get("texto") or c.get("cita") or "").strip()}
                  for c in citas if (c.get("texto") or c.get("cita"))],
        "confianza": str(crudo.get("confianza", "media")).lower(),
    }


def verificar(h: dict, paginas: Paginas) -> dict:
    """Ubica cada cita; corrige documento y página. Sin ninguna cita verificada, la confianza baja a «baja»."""
    for c in h["citas"]:
        lugar = paginas.ubicar(c["texto"], c.get("doc"), c.get("pagina"))
        c["verificada"] = lugar is not None
        if lugar:
            c["doc"], c["pagina"] = lugar
    if not any(c["verificada"] for c in h["citas"]):
        h["confianza"] = "baja"
    return h
