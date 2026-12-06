"""Ficha de competencias de cada organismo y filtro determinista de observaciones fuera de competencia o formales.

La ficha dice al agente qué observa y qué no observa su organismo (motor, pasadas 1 y 2) y alimenta un filtro posterior
que descarta, con motivo, lo que el agente escribió fuera de su competencia o lo puramente formal.

- Para SERNAGEOMIN, DGA, SEREMI MMA y SAG la ficha es la de la rama revisor-entidades (`prueba_revisor.ENTIDADES`), tal cual.
- Para el resto se arma de forma determinista: componentes que el organismo observó en otros proyectos (al menos
  `MIN_PARTE` de sus observaciones, `seleccion.estadisticas`, que excluye el proyecto evaluado a ciegas), PAS que observó
  y, como «no observas», los componentes que dominan otros organismos y que este casi no toca; más una lista curada
  corta (`CURADAS`) con el nombre completo y lo que las estadísticas no dicen.
"""
import re
from collections import Counter

MIN_PARTE = 0.05    # parte de las observaciones de un organismo para que un componente sea suyo
DUENO_PARTE = 0.15  # parte para que un organismo «domine» un componente (y se nombre como su dueño)
MIN_PAS = 0.05      # parte de sus observaciones con PAS para que un PAS sea suyo
MAX_AJENOS = 8      # componentes ajenos que se nombran en «no observas»
SIN_COMPONENTE = ("general", "otro", "normativa", "")

# Nombre legible de cada componente (taxonomia.md).
COMPONENTES = {
    "hidrogeologia": "hidrogeología y aguas subterráneas", "aguas_superficiales": "aguas superficiales, cauces e hidrología",
    "calidad_aire": "calidad del aire y emisiones", "ruido_vibraciones": "ruido y vibraciones",
    "flora_vegetacion": "flora y vegetación", "fauna": "fauna", "ecosistemas_acuaticos": "ecosistemas acuáticos continentales",
    "medio_marino": "medio marino", "suelo": "suelo", "geologia_geomorfologia": "geología, geomorfología y estabilidad",
    "riesgos_naturales": "riesgos naturales", "paisaje": "paisaje", "luminosidad": "luminosidad",
    "arqueologia_patrimonio": "arqueología y patrimonio cultural", "paleontologia": "paleontología",
    "medio_humano": "medio humano", "pueblos_indigenas": "pueblos indígenas", "vialidad_transporte": "vialidad y transporte",
    "residuos_sustancias": "residuos y sustancias peligrosas", "energia_cambio_climatico": "energía y cambio climático",
    "ordenamiento_territorial": "ordenamiento territorial", "areas_protegidas": "áreas protegidas y sitios prioritarios",
}

# Señales de cada componente en el TEXTO de una observación (más estrictas que documentos.TEMAS: «cierre» no es un tema,
# es el tipo de proyecto, y aparece en todo un EIA de cierre).
TEMAS_OBS = {
    "hidrogeologia": r"hidrogeol|acu[ií]fer|\bpozos?\b|sondaje|napa|fre[áa]tic|piezom|aguas?\s+subterr|alumbramient|recarga|"
                     r"derechos?\s+de\s+aguas?",
    "aguas_superficiales": r"\bcauces?\b|quebrada|escurr|escorrent|caudal|crecida|aguas?\s+superficial|hidrol[oó]g|canal(es)?\s+(de\s+)?"
                           r"(contorno|intercept|desv)|interceptor|aguas?\s+lluvia|drenaje|\bvegas?\b|bofedal|recurso\s+h[ií]drico|"
                           r"calidad\s+(del?\s+)?agua|\bPAS\s*15[5-9]",
    "calidad_aire": r"calidad\s+del\s+aire|emisi[oó]n(es)?\s+(atmosf|de\s+(gases|polvo|MP))|\bMP\s?10\b|\bMP\s?2[,.]5\b|"
                    r"material\s+particulado|CALPUFF|\bWRF\b|\bAERMOD\b|\bSO2\b|\bNOx\b|\bpolvo\b|olores?\b",
    "ruido_vibraciones": r"\bruido|ac[uú]stic|vibraci|tronadur|\bdB\(?A",
    "flora_vegetacion": r"\bflora\b|vegetaci|forestal|reforest|\bbosque|xerof|plantas?\b|plantaci|prendimiento|trasplante|"
                        r"vivero|Porlieria|especies?\s+vegetal|\bPAS\s*1(48|49|5[0-3])",
    "fauna": r"\bfauna\b|anfibi|reptil|mam[ií]fer|\baves?\b|avifauna|vertebrad|micromam|rescate\s+y\s+relocaliz|"
             r"perturbaci[oó]n\s+controlada|"
             r"\bPAS\s*146",
    "ecosistemas_acuaticos": r"biota\s+acu[áa]tic|limnol|macroinvertebr|ecosistemas?\s+acu[áa]tic|humedal|hidrobiol|\bpesca\b|acuicult",
    "medio_marino": r"\bmarin[oa]|oceanogr|borde\s+costero|concesi[oó]n\s+mar[ií]tima",
    "suelo": r"\bsuelos?\b|capacidad\s+de\s+uso|erosi[oó]n|escarpe|calicata|\bPAS\s*160",
    "geologia_geomorfologia": r"geol[oó]g|geomorf|botadero|relave|estabilidad\s+(f[ií]sica|qu[ií]mica|de\s+talud)|\btalud|\brajo\b|"
                              r"labores?\s+(mineras|subterr)|drenaje\s+[áa]cido|geot[ée]cn|\bPAS\s*13[5-7]",
    "riesgos_naturales": r"riesgos?\s+(natural|geol)|remoci[oó]n\s+en\s+masa|aluvi|s[ií]smic|sismo|tsunami|inundaci",
    "paisaje": r"\bpaisaj|visibilidad|turism",
    "luminosidad": r"lum[ií]nic|cielos?\s+nocturn|luminosidad",
    "arqueologia_patrimonio": r"arqueol|patrimonio\s+cultural|monumento|hallazgos?\s+(no\s+previstos|arqueol)|\bPAS\s*132",
    "paleontologia": r"paleont|f[oó]sil",
    "medio_humano": r"medio\s+humano|grupos?\s+humanos?|socioecon|actividades?\s+econ[oó]mic|empleo|mano\s+de\s+obra|"
                    r"capacitaci|comunidad(es)?\s+(local|cercan|aleda)",
    "pueblos_indigenas": r"ind[ií]gena|\bGHPPI\b|\bCONADI\b|consulta\s+ind",
    "vialidad_transporte": r"\bvial(idad)?\b|tr[áa]nsito|flujo\s+vehicular|\bcaminos?\s+p[uú]blic|"
                           r"transporte\s+de\s+(carga|insumos|personal)",
    "residuos_sustancias": r"residuos|\bRESPEL\b|\bRISES\b|\bRSAD\b|sustancias?\s+peligros|\bRILes?\b|aguas?\s+servidas|"
                           r"ba[ñn]os?\s+qu[ií]mic|combustible|derrame|\bPAS\s*1(38|39|4[0-2])",
    "energia_cambio_climatico": r"cambio\s+clim[áa]tic|efecto\s+invernadero|\bGEI\b|eficiencia\s+energ",
    "ordenamiento_territorial": r"plan\s+regulador|instrumentos?\s+de\s+planificaci|\bIPT\b|uso\s+de\s+suelo\s+urban|zonificaci",
    "areas_protegidas": r"[áa]reas?\s+protegid|sitio\s+prioritario|\bSNASPE\b|santuario",
}
TEMAS_OBS_RX = {k: re.compile(v, re.I) for k, v in TEMAS_OBS.items()}
# Antecedentes que ningún organismo sectorial observa (los revisa el SEA en la admisibilidad).
ADMINISTRATIVO = re.compile(r"inversi[oó]n|US\$|\bmonto\b|personer[ií]a|representante\s+legal|certificado\s+de\s+vigencia|"
                            r"listado\s+(completo\s+)?de\s+(la\s+)?normativa", re.I)
# Solicitudes puramente formales: se miran al comienzo de la observación, que es donde va lo que se pide.
FORMAL = re.compile(
    r"numeraci[oó]n|tipogr[áa]f|ortogr[áa]f|errores?\s+de\s+(edici[oó]n|redacci[oó]n|transcripci|digitaci)|\bsiglas?\b|"
    r"terminolog|formato\s+de\s+(las\s+)?tablas|tablas?\s+duplicad|duplicad[ao]s?\s+en\s+el\s+[íi]ndice|"
    r"encabezado|designaci[oó]n\s+de\s+la\s+norma|['‘’\"«]?DIA['‘’\"»]?\s+(en\s+lugar\s+de|vs\.?|por)\s+['‘’\"«]?EIA|"
    r"se\s+refiere\s+a\s+s[ií]\s+mismo|inconsistencias\s+internas\s+del\s+(documento|EIA|cap[ií]tulo)|corregir.{0,60}\b(datum|huso)\b",
    re.I)
# Pedir material que el EIA cita pero que no llegó a la revisión: el SEA lo tiene, no es observación al titular.
MATERIAL_FALTANTE = re.compile(
    r"no\s+(fueron|fue|han\s+sido)\s+(entregad|incluid|acompa[ñn]ad|revisad)|no\s+est[áa]n?\s+en\s+el\s+material|"
    r"material\s+(citado\s+pero\s+)?no\s+revisado|citad[oa]s?\s+pero\s+no\s+(est|fueron|se)|no\s+incluid[oa]s?\s+en\s+(el\s+)?trozo",
    re.I)
PIDE_DOCUMENTOS = re.compile(r"\b(acompa[ñn]|adjunt|entreg|incorpor)\w*\b.{0,80}\b(anexos?|ap[ée]ndices?|cap[ií]tulos?|material)\b",
                             re.I)
# Instrumentos que tramita un servicio por su PAS: pedirlos como solicitud principal es de ese servicio.
INSTRUMENTOS = [
    (re.compile(r"plan\s+de\s+cierre|abandono\s+pasivo", re.I), "137", "el plan de cierre de faena (PAS 137, SERNAGEOMIN)"),
    (re.compile(r"plan\s+de\s+manejo\s+(forestal|de\s+corta|de\s+preservaci)", re.I), "150", "el plan de manejo forestal (CONAF)"),
    (re.compile(r"rescate\s+y\s+relocalizaci|perturbaci[oó]n\s+controlada", re.I), "146", "el rescate y relocalización de fauna (SAG)"),
    (re.compile(r"monitoreo\s+arqueol|hallazgos?\s+arqueol", re.I), "132", "lo arqueológico (CMN)"),
]
RX_PAS = re.compile(r"\bPAS\s*(?:N[°º]\s*)?((?:\d{3}(?:\s*(?:,|/|;|y|e|-)\s*)?)+)|\bart(?:[íi]culo|\.)\s*(1[1-6]\d)\b", re.I)

# Fichas de la rama revisor-entidades (prueba_revisor.ENTIDADES), tal cual.
FICHAS = {
    "SERNAGEOMIN": {
        "nombre": "Servicio Nacional de Geología y Minería (SERNAGEOMIN)",
        "competencias": "geología, geomorfología y riesgos geológicos; estabilidad física y química de rajos, labores "
                        "subterráneas, botaderos, relaves y pilas; hidrogeología e hidroquímica vinculadas a las labores; "
                        "plan de cierre (Ley 20.551); PAS 135, 136, 137; seguridad minera (D.S. 132) con efecto ambiental; "
                        "vibraciones y tronaduras; patrimonio geológico",
        "no": "fauna, flora y suelo (SAG/CONAF); derechos de agua (DGA); arqueología (CMN); salud (SEREMI Salud)",
        "lb": r"geolog|geomorf|riesgo|hidrogeolog|hidrolog|vibraci|calidad.{0,5}agua|sismic|hidroq|pozo|"
              r"modelo.{0,6}(num|hg|hidro|concep)|estabilidad|geotec|botadero|relave|tronad",
    },
    "DGA": {
        "nombre": "Dirección General de Aguas (DGA)",
        "competencias": "hidrología e hidrogeología (línea de base, modelos conceptuales y numéricos, balances, niveles y "
                        "descensos), calidad y cantidad de aguas superficiales y subterráneas, derechos de agua y fuentes de "
                        "abastecimiento, cauces y obras hidráulicas, vegas y bofedales en lo hídrico, seguimiento "
                        "hidrogeológico y planes de alerta; PAS 155, 156, 157, 158",
        "no": "fauna y flora (SAG/CONAF), geotecnia de botaderos (SERNAGEOMIN), salud (SEREMI Salud), arqueología (CMN)",
        "lb": r"hidrolog|hidrogeolog|calidad.{0,5}agua|agua|clima|meteorol|vega|bofedal|humedal|hidroq|pozo|"
              r"modelo.{0,6}(num|hg|hidro|concep)|caudal|crecida|cauce",
    },
    "SEREMI MMA": {
        "nombre": "Secretaría Regional Ministerial del Medio Ambiente (SEREMI MMA)",
        "competencias": "visión integral del componente ambiental: área de influencia, ecosistemas terrestres y acuáticos, "
                        "flora y fauna en categoría, calidad del aire y emisiones, ruido, medio marino, paisaje, áreas "
                        "protegidas y sitios prioritarios, cambio climático, evaluación de impactos (art. 11), medidas, "
                        "compensación de biodiversidad y seguimiento",
        "no": "requisitos técnicos de PAS de otros servicios (salvo su efecto ambiental), salud de las personas en detalle",
        "lb": r"flora|fauna|vegeta|ecosist|aire|emision|ruido|marin|paisaj|proteg|biodivers|humedal|clima|suelo",
    },
    "SAG": {
        "nombre": "Servicio Agrícola y Ganadero (SAG)",
        "competencias": "fauna silvestre (Ley de Caza, PAS 146), flora y vegetación desde su ámbito, suelo y recursos "
                        "naturales renovables (PAS 160, escarpe, capacidad de uso, compensación), especies exóticas y plagas, "
                        "y lo que de la descripción, el área de influencia, impactos, medidas y seguimiento afecte esos componentes",
        "no": "agua (DGA), arqueología (CMN), salud (SEREMI Salud), geotecnia (SERNAGEOMIN)",
        "lb": r"fauna|flora|vegeta|suelo|ecosist",
    },
}

# Lista curada corta: nombre completo, componentes y PAS que la ficha o el rol legal dan aunque las estadísticas no los
# alcancen, palabras propias extra (regex) y, si hace falta, lo que no observa. «amplia»: sin filtro de competencia.
CURADAS = {
    "SERNAGEOMIN": {"componentes": ["ruido_vibraciones"], "pas": ["135", "136", "137"],
                    "claves": r"plan\s+de\s+cierre|post.?cierre|cierre\s+(de\s+faena|de\s+(los\s+)?botadero|de\s+(la\s+)?mina)|"
                              r"Ley\s+20\.?551|D\.?S\.?\s*(N[°º]\s*)?132|seguridad\s+minera|hidroqu[ií]m|muro"},
    "DGA": {"pas": ["155", "156", "157", "158"],
            "claves": r"\bagua|h[ií]dric|infiltraci|impermeabiliz|piscina|contenci[oó]n\s+de\s+(derrames|aguas)"},
    "SAG": {"pas": ["146", "160"],
            "claves": r"Ley\s+de\s+Caza|ex[óo]tic|plaga|recursos\s+naturales\s+renovables|recolonizaci|revegetaci"},
    "SEREMI MMA": {"amplia": True},
    "PAC": {"nombre": "Participación ciudadana (observaciones de la comunidad)", "amplia": True,
            "competencias": "cualquier efecto del proyecto sobre la comunidad, su territorio y su entorno",
            "no": "requisitos técnicos de los PAS"},
    "CMN": {"nombre": "Consejo de Monumentos Nacionales (CMN)", "pas": ["132"],
            "claves": r"monumento|patrimonio|arqueol|paleont|hallazgo"},
    "CONADI": {"nombre": "Corporación Nacional de Desarrollo Indígena (CONADI)",
               "claves": r"ind[ií]gena|GHPPI|consulta|tierras?\s+ind|comunidad"},
    "CONAF": {"nombre": "Corporación Nacional Forestal (CONAF)", "pas": ["148", "149", "150", "151", "152", "153"],
              "claves": r"bosque|forestal|xerof|reforest|corta|incendio|SNASPE|plan\s+de\s+manejo"},
    "DIRECTEMAR": {"nombre": "Dirección General del Territorio Marítimo y de Marina Mercante (DIRECTEMAR)",
                   "claves": r"mar[ií]tim|costa|portuari|emisario|descarga|derrame|lastre"},
    "DOH": {"nombre": "Dirección de Obras Hidráulicas (DOH)", "pas": ["157", "159"],
            "claves": r"obras?\s+hidr[áa]ulic|aguas?\s+lluvia|defensa|colector|embalse"},
    "GORE": {"nombre": "Gobierno Regional (GORE)", "componentes": ["ordenamiento_territorial"],
             "claves": r"estrategia\s+regional|desarrollo\s+regional|\bPROT\b|pol[ií]tica\s+regional|plan\s+regional"},
    "Municipalidad": {"nombre": "Municipalidad (I. Municipalidad de la comuna)", "componentes": ["ordenamiento_territorial"],
                      "claves": r"plan\s+regulador|PLADECO|comunal|municipal|vecin"},
    "SEREMI Agricultura": {"nombre": "Secretaría Regional Ministerial de Agricultura (SEREMI Agricultura)", "pas": ["160"],
                           "claves": r"agr[ií]col|ganader|riego|capacidad\s+de\s+uso|predio"},
    "SEREMI Desarrollo Social": {"nombre": "Secretaría Regional Ministerial de Desarrollo Social y Familia",
                                 "claves": r"social|reasentamient|sistemas?\s+de\s+vida|poblaci[oó]n"},
    "SEREMI Energia": {"nombre": "Secretaría Regional Ministerial de Energía (SEREMI Energía)",
                       "claves": r"energ[ée]tic|energ[ií]a|electric|combustible|emisiones\s+de\s+GEI"},
    "SEREMI MINVU": {"nombre": "Secretaría Regional Ministerial de Vivienda y Urbanismo (SEREMI MINVU)",
                     "componentes": ["ordenamiento_territorial"], "pas": ["160", "161"],
                     "claves": r"urban|plan\s+regulador|planificaci[oó]n\s+territorial|zona|LGUC"},
    "SEREMI MOP": {"nombre": "Secretaría Regional Ministerial de Obras Públicas (SEREMI MOP)",
                   "claves": r"obras?\s+p[uú]blic|concesi|faja\s+fiscal|infraestructura"},
    "SEREMI Salud": {"nombre": "Secretaría Regional Ministerial de Salud (SEREMI Salud)",
                     "componentes": ["calidad_aire", "ruido_vibraciones", "residuos_sustancias"],
                     "pas": ["126", "138", "139", "140", "141", "142"],
                     "claves": r"salud|sanitari|agua\s+potable|aguas\s+servidas|olor|D\.?S\.?\s*(N[°º]\s*)?(38|594)\b|"
                               r"riesgo\s+para\s+la\s+salud"},
    "SEREMI Transportes": {"nombre": "Secretaría Regional Ministerial de Transportes y Telecomunicaciones",
                           "claves": r"tr[áa]nsito|transporte|vehicul|\bIMIV\b|\bEISTU\b|seguridad\s+vial"},
    "SUBPESCA": {"nombre": "Subsecretaría de Pesca y Acuicultura (SUBPESCA)", "pas": ["119"],
                 "claves": r"hidrobiol[oó]g|pesca|acuicult|\bAMERB\b|recursos?\s+bent"},
    "Vialidad": {"nombre": "Dirección de Vialidad (MOP)", "claves": r"camino|ruta|faja\s+fiscal|acceso|atravieso|paralelismo|pavimento"},
}


def _parte(componentes: Counter) -> dict[str, float]:
    total = sum(c for k, c in componentes.items() if k not in SIN_COMPONENTE) or 1
    return {k: c / total for k, c in componentes.items() if k not in SIN_COMPONENTE}


def _pas(pas: Counter) -> set[str]:
    """PAS que el organismo observa: los que suman al menos MIN_PAS de sus observaciones con PAS («155; 157» cuenta para ambos)."""
    cuenta: Counter = Counter()
    for k, n in pas.items():
        for p in re.findall(r"\d{3}", str(k)):
            cuenta[p] += n
    total = sum(cuenta.values()) or 1
    return {p for p, n in cuenta.items() if n / total >= MIN_PAS}


def duenos(por_ent: dict) -> dict[str, list[str]]:
    """Componente -> organismos que lo dominan (al menos DUENO_PARTE de sus observaciones), de mayor a menor parte."""
    out: dict[str, list[tuple[float, str]]] = {}
    for ent, e in por_ent.items():
        for k, p in _parte(e["componentes"]).items():
            if p >= DUENO_PARTE:
                out.setdefault(k, []).append((p, ent))
    return {k: [e for _, e in sorted(v, reverse=True)] for k, v in out.items()}


def ficha(entidad: str, por_ent: dict) -> dict:
    """Ficha de competencias. por_ent: segundo valor de seleccion.estadisticas (ya sin el proyecto, si es a ciegas).
    -> {entidad, nombre, competencias, no, componentes[], pas[], claves, amplia, lb}."""
    cur = CURADAS.get(entidad, {})
    stats = por_ent.get(entidad, {"componentes": Counter(), "pas": Counter()})
    parte = _parte(stats["componentes"])
    comps = sorted({k for k, p in parte.items() if p >= MIN_PARTE} | set(cur.get("componentes", [])),
                   key=lambda k: -parte.get(k, 0))
    pas = sorted(_pas(stats["pas"]) | set(cur.get("pas", [])))
    base = FICHAS.get(entidad)
    if base:
        nombre, competencias, no = base["nombre"], base["competencias"], base["no"]
    else:
        nombre = cur.get("nombre", entidad)
        competencias = cur.get("competencias") or "; ".join(COMPONENTES.get(k, k.replace("_", " ")) for k in comps)
        if pas:
            competencias += "; PAS " + ", ".join(pas)
        # «no observas»: los componentes ajenos más observados en el SEIA, con quien los observa
        frecuencia: Counter = Counter()
        for e in por_ent.values():
            frecuencia.update(e["componentes"])
        ajenos = []
        for k, ents in sorted(duenos(por_ent).items(), key=lambda kv: -frecuencia[kv[0]]):
            otros = [e for e in ents if e != entidad][:2]
            if k not in comps and otros and parte.get(k, 0) < MIN_PARTE / 2:
                ajenos.append(f"{COMPONENTES.get(k, k)} ({'/'.join(otros)})")
        no = cur.get("no") or "; ".join(ajenos[:MAX_AJENOS]) or "lo que no afecte sus componentes"
    claves = "|".join(f"(?:{TEMAS_OBS[k]})" for k in comps if k in TEMAS_OBS)
    if cur.get("claves"):
        claves = f"{claves}|(?:{cur['claves']})" if claves else cur["claves"]
    return {"entidad": entidad, "nombre": nombre, "competencias": competencias, "no": no, "componentes": comps,
            "pas": pas, "claves": claves, "amplia": bool(cur.get("amplia")), "lb": (base or {}).get("lb")}


def pas_citados(texto: str) -> set[str]:
    out = set()
    for m in RX_PAS.finditer(texto or ""):
        out |= set(re.findall(r"\d{3}", m.group(1) or m.group(2) or ""))
    return out


COMIENZO = 200  # caracteres donde va lo que se pide («Se solicita al titular corregir …»)


def comienzo(texto: str) -> str:
    return (texto or "")[:COMIENZO]


def descartar(obs: dict, f: dict) -> str | None:
    """Motivo para dejar fuera una observación del oficio, o None si queda. Determinista: mira el texto, el componente y
    el capítulo que declaró el agente, y lo cruza con la ficha. Lo dudoso se deja pasar (no se quiere bajar la cobertura)."""
    texto = str(obs.get("observacion") or "")
    if not texto.strip():
        return "sin texto"
    if FORMAL.search(comienzo(texto)):
        return "formal: pide corregir edición, numeración, siglas o redacción, sin efecto en un componente"
    if MATERIAL_FALTANTE.search(texto) and PIDE_DOCUMENTOS.search(comienzo(texto)):
        return "material faltante: pide documentos que el EIA cita pero que no llegaron a la revisión"
    if f.get("amplia"):
        return None
    componente = str(obs.get("componente") or "")
    claves = re.compile(f["claves"], re.I) if f.get("claves") else None
    propia = str(obs.get("competencia") or "").lower()
    if propia.startswith("ajena"):
        return f"fuera de competencia (el agente la marcó ajena): {propia[:120]}"
    mia = bool(claves and claves.search(texto)) or componente in f["componentes"]
    citados = pas_citados(texto) | set(re.findall(r"\d{3}", str(obs.get("pas") or "")))
    es_pas = obs.get("tipo") == "pas" or obs.get("capitulo_icsara") == "pas"
    # PAS ajenos: si la observación no toca nada propio, o si lo que pide (el comienzo) es un PAS de otro servicio
    pedidos = pas_citados(comienzo(texto)) or (citados if not mia else set())
    for rx, pas, que in INSTRUMENTOS:  # salvo que lo pedido nombre también un componente propio
        if pas not in f["pas"] and rx.search(comienzo(texto)) and not (claves and claves.search(comienzo(texto))):
            return f"fuera de competencia: lo que pide es {que}"
    if es_pas and pedidos and not citados & set(f["pas"]):
        return (f"fuera de competencia: PAS {', '.join(sorted(pedidos))} no son de {f['entidad']} "
                f"(los suyos: {', '.join(f['pas']) or 'ninguno'})")
    if mia:
        return None
    temas = sorted(k for k, rx in TEMAS_OBS_RX.items() if k not in f["componentes"] and rx.search(texto))
    if temas:
        return f"fuera de competencia: trata {', '.join(COMPONENTES.get(k, k) for k in temas)}, sin componente de {f['entidad']}"
    if ADMINISTRATIVO.search(texto):
        return "fuera de competencia: antecedentes administrativos o económicos (los revisa el SEA)"
    return None
