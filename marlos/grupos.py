"""Qué documentos lee cada agente: grupos temáticos por organismo, filtrados por su competencia.

Generaliza `prueba_revisor.cmd_grupos` (rama revisor-entidades, fichas fijas para 4 organismos) a cualquier organismo:
la competencia sale de los componentes que el organismo observó en otros proyectos (seleccion.estadisticas).
"""
from collections import Counter

from .documentos import densidades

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


def competencia(componentes: Counter) -> set[str]:
    total = sum(c for k, c in componentes.items() if k not in ("general", "otro", "")) or 1
    return {k for k, c in componentes.items() if c / total >= MIN_PARTE}


def armar(indice: dict, textos: dict[str, str], componentes: Counter, pas_entidad: set[str],
          limite: int = LIMITE) -> dict[str, list[str]]:
    """indice: {doc: datos de Documento}; textos: {doc: texto completo}. -> {nombre de grupo: [docs]}.
    Capítulos y documentos de descripción, impactos y medidas entran siempre; la línea de base y los anexos solo si
    tratan un componente de la competencia del organismo; los PAS, si son de los que el organismo observa."""
    comp = competencia(componentes)
    por_grupo: dict[str, list[str]] = {g: [] for g, _ in GRUPOS}
    for doc, d in indice.items():
        if d.get("faltante") or d.get("tipo") == "indice" or d.get("portada") or len(textos.get(doc, "")) < MIN_CARACTERES:
            continue
        grupo = next((g for g, roles in GRUPOS if d.get("rol") in roles), None)
        if grupo is None:
            continue
        anexo = d.get("tipo") in ("anexo", "apendice", "documento", "seccion")
        if grupo == "linea_base" or (anexo and grupo != "descripcion"):
            temas = {k for k, v in densidades(textos[doc]).items() if v >= MIN_DENSIDAD}
            es_pas = grupo == "normativa_pas" and any(f"PAS {p}" in d.get("titulo", "") for p in pas_entidad)
            if not (temas & comp or es_pas or (grupo != "linea_base" and d.get("tipo") == "capitulo")):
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
