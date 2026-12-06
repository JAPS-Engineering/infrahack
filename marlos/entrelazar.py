"""Relaciones deterministas entre los documentos de un mismo EIA, cada una con su motivo (sin LLM).

- parte_de: portada, parte o apéndice -> documento principal de su anexo; anexo o documento suelto -> su capítulo.
- remite_a: el texto cita «Anexo 3.8», «Apéndice II», «Capítulo 4» o «sección 4.4.2» de otro documento del EIA.
  Lo citado que no está en el material queda como nodo faltante (no es una omisión del titular: no se descargó).
- pas: «PAS 160» o «artículo 160» -> el anexo de ese permiso.
- trata_tema: un documento de línea de base dominado por un tema (fauna, ruido, hidrogeología...) -> los capítulos de
  impactos, medidas y seguimiento que tratan ese tema, con las páginas donde más aparece.
"""
import re
from collections import defaultdict

from .documentos import RX_ANEXO, RX_APEND, RX_PAS, TEMAS_RX, Documento, densidades, id_anexo

RX_CAP_CITA = re.compile(r"\b(?:el|del|en\s+el|ver|ver\s+el|al|seg[uú]n(?:\s+el)?)\s+Cap[ií]tulo\s+(\d{1,2})(?!\d)", re.I)
RX_SECCION_CITA = re.compile(r"\b(?:secci[oó]n|numeral|apartado|ac[aá]pite)\s+(\d{1,2})((?:\.\d{1,2}){1,4})\b", re.I)
NOMBRE_TEMA = {
    "calidad_aire": "calidad del aire", "ruido_vibraciones": "ruido y vibraciones", "flora_vegetacion": "flora y vegetación",
    "fauna": "fauna", "hidrogeologia": "hidrogeología", "aguas_superficiales": "aguas superficiales", "suelo": "suelo",
    "geologia_geomorfologia": "geología y geomorfología", "arqueologia_patrimonio": "arqueología y patrimonio",
    "paleontologia": "paleontología", "medio_humano": "medio humano", "pueblos_indigenas": "pueblos indígenas",
    "vialidad_transporte": "vialidad y transporte", "residuos_sustancias": "residuos y sustancias", "paisaje": "paisaje",
    "areas_protegidas": "áreas protegidas",
}
ROLES_DESTINO_TEMA = ("prediccion_impactos", "medidas", "seguimiento")
UMBRAL_TEMA_ORIGEN = 8.0      # menciones por 10 mil caracteres para decir que un documento «trata» un tema
MIN_MENCIONES_DESTINO = 5     # menciones del tema en el capítulo de destino


def numero(anexo: str) -> int | None:
    m = re.match(r"\d+", anexo)
    return int(m.group()) if m else None


def fragmento(texto, ini, fin, margen=60):
    return re.sub(r"\s+", " ", texto[max(0, ini - margen):fin + margen]).strip()


def principales(docs: list[Documento]):
    """Documento principal de cada anexo, apéndice y capítulo: el más largo que no es portada."""
    def mejor(ds):
        return max(ds, key=lambda d: (not d.portada, d.caracteres))
    por_anexo, por_cap, por_apend = defaultdict(list), defaultdict(list), defaultdict(list)
    for d in docs:
        if d.faltante:
            continue
        if d.tipo == "anexo":
            por_anexo[d.anexo].append(d)
        elif d.tipo == "capitulo":
            por_cap[d.capitulo].append(d)
        elif d.tipo == "apendice":
            por_apend[(d.anexo, d.apendice)].append(d)
    return ({k: mejor(v) for k, v in por_anexo.items()}, {k: mejor(v) for k, v in por_cap.items()},
            {k: mejor(v) for k, v in por_apend.items()})


def entrelazar(docs: list[Documento], textos: dict[str, list[str]]):
    """-> (relaciones [{de, a, verbo, motivo}], documentos faltantes [Documento])."""
    anexos, capitulos, apendices = principales(docs)
    rel, faltantes = [], {}

    def agregar(de, a, verbo, motivo):
        if de != a:
            rel.append({"de": de, "a": a, "verbo": verbo, "motivo": motivo})

    # --- estructura
    for d in docs:
        if d.tipo == "anexo" and anexos.get(d.anexo) and anexos[d.anexo].doc != d.doc:
            agregar(d.doc, anexos[d.anexo].doc, "parte_de", f"{'portada' if d.portada else 'parte'} del Anexo {d.anexo}")
        elif d.tipo == "apendice":
            p = apendices.get((d.anexo, d.apendice))
            if p and p.doc != d.doc:
                agregar(d.doc, p.doc, "parte_de", f"otra parte del Apéndice {d.apendice}")
            elif d.anexo and anexos.get(d.anexo):
                agregar(d.doc, anexos[d.anexo].doc, "parte_de", f"Apéndice {d.apendice} del Anexo {d.anexo}")
            elif d.capitulo in capitulos:
                agregar(d.doc, capitulos[d.capitulo].doc, "parte_de", f"apéndice que el EIA numera bajo el capítulo {d.capitulo}")
        if d.tipo in ("anexo", "documento", "seccion") and d.capitulo in capitulos and (
                d.tipo != "anexo" or anexos.get(d.anexo) is d):
            como = {"anexo": f"el Anexo {d.anexo} se numera bajo el capítulo {d.capitulo}",
                    "documento": f"viene en la carpeta del capítulo {d.capitulo} ({d.carpeta})",
                    "seccion": f"sección {d.capitulo}.x del capítulo {d.capitulo}"}[d.tipo]
            agregar(d.doc, capitulos[d.capitulo].doc, "parte_de", como)

    # --- citas en el texto
    for d in docs:
        if d.tipo == "indice" or d.doc not in textos:
            continue
        citas: dict[tuple[str, str], tuple[int, str]] = {}  # (destino, verbo) -> (menciones, motivo de la primera)

        def anotar(destino: str, verbo: str, motivo: str, citas=citas):
            n, primero = citas.get((destino, verbo), (0, motivo))
            citas[(destino, verbo)] = (n + 1, primero)
        for n_pag, pag in enumerate(textos[d.doc], 1):
            for m in RX_ANEXO.finditer(pag):
                ax = id_anexo(m)
                if ax == d.anexo:
                    continue
                destino = anexos.get(ax)
                if destino is None and "." not in ax:
                    continue  # «Anexo 3» sin subnúmero: ambiguo entre 3.1, 3.2...
                if destino is None:
                    faltantes.setdefault(ax, Documento(doc=f"faltante-anexo-{ax}", titulo=f"Anexo {ax} (no está en el material)",
                                                       carpeta="", tipo="anexo", anexo=ax, faltante=True,
                                                       capitulo=numero(ax)))
                    destino = faltantes[ax]
                anotar(destino.doc, "remite_a", f"cita «…{fragmento(pag, m.start(), m.end())}…» (pág. {n_pag})")
            for m in RX_APEND.finditer(pag):
                ap = re.sub(r"(\d)([A-H])", r"\1.\2", re.sub(r"[\s\-.]+", ".", m.group(1).upper().strip()))
                destino = apendices.get((d.anexo, ap)) if d.anexo else None
                if destino is None:
                    destino = next((v for (a, k), v in apendices.items() if k == ap and a and ap.startswith(a)), None)
                if destino is None or destino.doc == d.doc:
                    continue
                anotar(destino.doc, "remite_a", f"cita «…{fragmento(pag, m.start(), m.end())}…» (pág. {n_pag})")
            for rx in (RX_CAP_CITA, RX_SECCION_CITA):
                for m in rx.finditer(pag):
                    cap = int(m.group(1))
                    destino = capitulos.get(cap)
                    if destino is None or cap == d.capitulo:
                        continue
                    anotar(destino.doc, "remite_a", f"cita «…{fragmento(pag, m.start(), m.end())}…» (pág. {n_pag})")
            for m in RX_PAS.finditer(pag):
                num = m.group(1) or m.group(2)
                destino = next((x for x in docs if x.doc != d.doc and not x.faltante and x.tipo in ("anexo", "documento")
                                and re.search(rf"\bPASM?\s*{num}\b", x.titulo, re.I)), None)
                if destino is None:
                    continue
                anotar(destino.doc, "pas", f"menciona el PAS {num} «…{fragmento(pag, m.start(), m.end())}…» (pág. {n_pag})")
        for (destino, verbo), (n, motivo) in citas.items():
            agregar(d.doc, destino, verbo, motivo + (f"; {n} menciones" if n > 1 else ""))

    # --- temas: línea de base -> impactos, medidas y seguimiento
    por_rol = defaultdict(list)
    for c in capitulos.values():
        por_rol[c.rol].append(c)
    destinos = [c for r in ROLES_DESTINO_TEMA for c in por_rol.get(r, [])]
    for d in docs:
        if d.rol != "linea_base" or d.tipo == "indice" or d.portada or d.doc not in textos:
            continue
        texto = "\n".join(textos[d.doc])
        dens = densidades(texto)
        tema, valor = max(dens.items(), key=lambda kv: kv[1])
        if valor < UMBRAL_TEMA_ORIGEN:
            continue
        for c in destinos:
            por_pag = [len(TEMAS_RX[tema].findall(p)) for p in textos.get(c.doc, [])]
            total = sum(por_pag)
            if total < MIN_MENCIONES_DESTINO:
                continue
            top = sorted(range(len(por_pag)), key=lambda i: -por_pag[i])[:3]
            agregar(d.doc, c.doc, "trata_tema",
                    f"{NOMBRE_TEMA[tema]}: {valor:.0f} menciones por 10 mil caracteres en este documento; el capítulo "
                    f"{c.capitulo} lo trata en {total} menciones (págs. {', '.join(str(i + 1) for i in sorted(top))})")
    return rel, list(faltantes.values())
