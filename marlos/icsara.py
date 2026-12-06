"""ICSARA consolidado: el código decide qué va y en qué orden; no hay LLM en este paso.

1. Por organismo: se descartan observaciones sin texto y se funden duplicados (mismo componente y texto parecido).
2. Entre organismos: se funden las que piden lo mismo (mismo capítulo, texto parecido o la misma cita verificada) y
   quedan atribuidas a todos los organismos que la formulan.
3. Orden: capítulos en el orden de taxonomia.md; dentro de cada uno, gravedad y luego organismo.
"""
import json
import re
import unicodedata
from pathlib import Path

CAPITULOS = [
    ("descripcion_proyecto", "Descripción del proyecto"), ("area_influencia", "Área de influencia"),
    ("linea_base", "Línea de base"), ("normativa", "Plan de cumplimiento de la legislación ambiental"),
    ("pas", "Permisos ambientales sectoriales"), ("art11", "Efectos, características o circunstancias del artículo 11"),
    ("prediccion_impactos", "Predicción y evaluación de impactos"), ("medidas", "Plan de medidas de mitigación, reparación y compensación"),
    ("contingencias", "Plan de prevención de contingencias y emergencias"), ("seguimiento", "Plan de seguimiento"),
    ("compromisos_voluntarios", "Compromisos ambientales voluntarios"), ("ppdr", "Políticas, planes y programas"),
    ("participacion_consulta", "Participación ciudadana y consulta indígena"), ("ficha_resumen", "Ficha resumen"),
    ("otro", "Otros"),
]
ORDEN = {k: i for i, (k, _) in enumerate(CAPITULOS)}
GRAVEDAD = {"alta": 0, "media": 1, "baja": 2}
UMBRAL_MISMO_ORGANISMO = 0.6
UMBRAL_ENTRE_ORGANISMOS = 0.5
VACIAS = frozenset([
    "se", "solicita", "al", "titular", "que", "de", "del", "la", "las", "los", "el", "en", "y", "a", "para", "por", "con",
    "su", "sus", "un", "una", "lo", "como", "este", "esta", "proyecto", "eia",
])


def palabras(t: str) -> set[str]:
    t = unicodedata.normalize("NFKD", t.lower()).encode("ascii", "ignore").decode()
    return {w for w in re.findall(r"[a-z0-9]{3,}", t) if w not in VACIAS}


def parecido(a: str, b: str) -> float:
    pa, pb = palabras(a), palabras(b)
    return len(pa & pb) / len(pa | pb) if pa and pb else 0.0


def misma_cita(a: dict, b: dict) -> bool:
    ca = {(c["doc"], c["pagina"]) for c in a["citas"] if c.get("verificada")}
    cb = {(c["doc"], c["pagina"]) for c in b["citas"] if c.get("verificada")}
    return bool(ca & cb)


def fundir(grupo: list[dict]) -> dict:
    """La de mayor gravedad y confianza manda; suma organismos, citas y orígenes."""
    base = min(grupo, key=lambda h: (GRAVEDAD.get(h["gravedad"], 1), {"alta": 0, "media": 1, "baja": 2}.get(h["confianza"], 1)))
    citas, vistos = [], set()
    for h in grupo:
        for c in h["citas"]:
            k = (c.get("doc"), c.get("pagina"), c.get("texto"))
            if k not in vistos:
                vistos.add(k)
                citas.append(c)
    organismos = sorted({o for h in grupo for o in h.get("organismos", [h["entidad"]])})
    return {**base, "organismos": organismos, "citas": citas, "origen": sorted({i for h in grupo for i in h.get("origen", [h["id"]])})}


def agrupar(hallazgos: list[dict], umbral: float, mismo_capitulo: bool) -> list[dict]:
    grupos: list[list[dict]] = []
    for h in hallazgos:
        for g in grupos:
            r = g[0]
            if mismo_capitulo and r["capitulo_icsara"] != h["capitulo_icsara"]:
                continue
            if not mismo_capitulo and r["componente"] != h["componente"]:
                continue
            if parecido(r["observacion"], h["observacion"]) >= umbral or (
                    misma_cita(r, h) and parecido(r["observacion"], h["observacion"]) >= umbral / 2):
                g.append(h)
                break
        else:
            grupos.append([h])
    return [fundir(g) for g in grupos]


def consolidar(hallazgos: list[dict]) -> list[dict]:
    """-> observaciones numeradas del ICSARA, con capitulo, numero, organismos y citas."""
    por_org: dict[str, list[dict]] = {}
    for h in hallazgos:
        if h.get("observacion"):
            por_org.setdefault(h["entidad"], []).append(h)
    oficios = [o for hs in por_org.values() for o in agrupar(hs, UMBRAL_MISMO_ORGANISMO, mismo_capitulo=False)]
    finales = agrupar(oficios, UMBRAL_ENTRE_ORGANISMOS, mismo_capitulo=True)
    finales.sort(key=lambda o: (ORDEN.get(o["capitulo_icsara"], len(ORDEN)), GRAVEDAD.get(o["gravedad"], 1),
                                o["organismos"][0]))
    cuenta: dict[str, int] = {}
    for o in finales:
        cuenta[o["capitulo_icsara"]] = cuenta.get(o["capitulo_icsara"], 0) + 1
        o["numero"] = f"{ORDEN.get(o['capitulo_icsara'], len(ORDEN)) + 1}.{cuenta[o['capitulo_icsara']]}"
    return finales


def oficios(hallazgos: list[dict]) -> dict[str, list[dict]]:
    """Oficio simulado por organismo (sus observaciones fundidas, en orden de capítulo)."""
    por_org: dict[str, list[dict]] = {}
    for h in hallazgos:
        por_org.setdefault(h["entidad"], []).append(h)
    return {e: sorted(agrupar(hs, UMBRAL_MISMO_ORGANISMO, mismo_capitulo=False),
                      key=lambda o: (ORDEN.get(o["capitulo_icsara"], len(ORDEN)), GRAVEDAD.get(o["gravedad"], 1)))
            for e, hs in por_org.items()}


def markdown(obs: list[dict], proyecto: dict) -> str:
    lineas = [f"# ICSARA simulado: {proyecto.get('nombre', '')}", "",
              "Informe consolidado de solicitud de aclaraciones, rectificaciones y/o ampliaciones generado por Marlos a "
              "partir de la revisión de agentes por organismo. Es una simulación: no reemplaza el pronunciamiento de "
              "los organismos.", ""]
    nombres = dict(CAPITULOS)
    actual = None
    for o in obs:
        if o["capitulo_icsara"] != actual:
            actual = o["capitulo_icsara"]
            lineas += ["", f"## {ORDEN.get(actual, len(ORDEN)) + 1}. {nombres.get(actual, actual)}", ""]
        lineas.append(f"**{o['numero']}.** {o['observacion']} *({', '.join(o['organismos'])}; gravedad {o['gravedad']})*")
        for c in o["citas"]:
            if c.get("verificada"):
                lineas.append(f"   - Cita: “{c['texto']}” ({c['doc']}, pág. {c['pagina']})")
        lineas.append("")
    return "\n".join(lineas)


def escribir(obs: list[dict], proyecto: dict, carpeta: Path) -> dict:
    carpeta.mkdir(parents=True, exist_ok=True)
    with open(carpeta / "icsara.jsonl", "w", encoding="utf8") as fh:
        for o in obs:
            fh.write(json.dumps(o, ensure_ascii=False) + "\n")
    (carpeta / "icsara.md").write_text(markdown(obs, proyecto), encoding="utf8")
    por_capitulo: dict[str, int] = {}
    for o in obs:
        por_capitulo[o["capitulo_icsara"]] = por_capitulo.get(o["capitulo_icsara"], 0) + 1
    return por_capitulo
