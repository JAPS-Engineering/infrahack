"""Qué documentos lee cada agente: grupos temáticos por organismo, filtrados por su competencia.

Generaliza `prueba_revisor.cmd_grupos` (rama revisor-entidades, fichas fijas para 4 organismos) a cualquier organismo:
la competencia sale de los componentes que el organismo observó en otros proyectos (seleccion.estadisticas).
"""
import re
from collections import Counter

from .documentos import TEMAS

GRUPOS = [  # (grupo, papeles de capítulo que entran)
    ("descripcion", {"descripcion_proyecto", "area_influencia"}),
    ("linea_base", {"linea_base"}),
    ("impactos", {"prediccion_impactos", "art11"}),
    ("medidas_seguimiento", {"medidas", "contingencias", "seguimiento", "compromisos_voluntarios"}),
    ("normativa_pas", {"normativa"}),
]
LIMITE = 650_000       # caracteres por agente (un agente con herramientas lo lee en ~5 min)
MIN_CARACTERES = 300   # portadas y archivos vacíos no se revisan
MIN_DENSIDAD = 3.0     # menciones por 10 mil caracteres para que un documento «trate» un tema
MIN_PARTE = 0.05       # parte de las observaciones del organismo para que un componente sea de su competencia
PRINCIPAL = 0.5        # un tema es principal en un anexo si su densidad es al menos la mitad de la del tema mayor
# «cierre» no es tema en un EIA de cierre (aparece en todas las páginas e inflaba geología en anexos de flora o suelo)
TEMAS_ANEXO = {k: re.compile(v.replace(r"|\bcierre\b", ""), re.I) for k, v in TEMAS.items()}


def temas_principales(texto: str) -> set[str]:
    """Temas de los que trata un anexo: densidad (menciones por 10 mil caracteres) sobre MIN_DENSIDAD y cerca del mayor."""
    n = max(len(texto), 1)
    dens = {k: len(rx.findall(texto)) * 10_000 / n for k, rx in TEMAS_ANEXO.items()}
    tope = max(dens.values(), default=0.0)
    return {k for k, v in dens.items() if v >= MIN_DENSIDAD and v >= PRINCIPAL * tope}


def competencia(componentes: Counter) -> set[str]:
    total = sum(c for k, c in componentes.items() if k not in ("general", "otro", "")) or 1
    return {k for k, c in componentes.items() if c / total >= MIN_PARTE}


def armar(indice: dict, textos: dict[str, str], componentes: Counter, pas_entidad: set[str],
          limite: int = LIMITE, lb: str | None = None) -> dict[str, list[str]]:
    """indice: {doc: datos de Documento}; textos: {doc: texto completo}. -> {nombre de grupo: [docs]}.
    Los capítulos entran siempre (también el de línea de base: es corto y es donde el organismo ve si su componente
    está); los anexos solo si su tema principal es de la competencia del organismo, si su título calza con la ficha
    del organismo (`lb`, competencias.FICHAS) o, en PAS, si es de los que el organismo observa."""
    comp = competencia(componentes)
    rx_lb = re.compile(lb, re.I) if lb else None
    por_grupo: dict[str, list[str]] = {g: [] for g, _ in GRUPOS}
    for doc, d in indice.items():
        if d.get("faltante") or d.get("tipo") == "indice" or d.get("portada") or len(textos.get(doc, "")) < MIN_CARACTERES:
            continue
        grupo = next((g for g, roles in GRUPOS if d.get("rol") in roles), None)
        if grupo is None:
            continue
        anexo = d.get("tipo") in ("anexo", "apendice", "documento", "seccion")
        if anexo and grupo != "descripcion":
            es_pas = grupo == "normativa_pas" and any(f"PAS {p}" in d.get("titulo", "") for p in pas_entidad)
            por_titulo = bool(rx_lb and grupo == "linea_base" and rx_lb.search(d.get("titulo") or doc))
            if not (temas_principales(textos[doc]) & comp or es_pas or por_titulo):
                continue
        por_grupo[grupo].append(doc)
    grupos = {}
    for g, docs in por_grupo.items():
        lote, tam, n = [], 0, 1
        for doc in sorted(docs, key=lambda x: -len(textos[x])):
            if lote and tam + len(textos[doc]) > limite:
                grupos[f"{g}_{n}"] = sorted(lote)
                lote, tam, n = [], 0, n + 1
            lote.append(doc)
            tam += len(textos[doc])
        if lote:
            grupos[g if n == 1 else f"{g}_{n}"] = sorted(lote)
    return grupos
