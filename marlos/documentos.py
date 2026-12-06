"""Qué es cada archivo de un EIA (capítulo, anexo, apéndice), su texto limpio por página y sus temas.

Los nombres vienen de los PDF del SEIA: `<carpeta del zip>__<archivo>`, con acentos codificados como `_769_` (acento
combinante) y a veces perdidos (`Secci_n`). Los capítulos se reconocen por título, no por número: la numeración
cambia entre EIA (2132353190 usa 5 = art. 11 y 6 = medidas; los más nuevos 5 = art. 11 y 7 = medidas).
"""
import re
import unicodedata
from collections import Counter
from dataclasses import asdict, dataclass, field
from pathlib import Path

CODIGO = re.compile(r"_(\d{3,4})_")
# La letra de un anexo va en mayúscula y el resto sin distinguir: «Anexo 3 y 4» no es el anexo «3.Y».
RX_ANEXO = re.compile(r"\b(?i:Anexos?)\s+(\d{1,2})([A-H](?=[\s\-.]*\d))?"
                      r"(?:[\s\-.‑]*?(\d{1,2}|[A-H])(?![A-Za-záéíóúñ]))?")
RX_CAP = re.compile(r"\b(?:Cap[ií]tulo|Cap)[.\s]*(\d{1,2})(?!\d)", re.I)
RX_APEND = re.compile(r"\b(?:Ap[eé]?\s?ndice|Ac[aá]pite)\s+"
                      r"([IVX]+\b|\d{1,2}(?:\s?[A-H](?![a-z]))?(?:[\s\-.](?:\d{1,2}|[A-H](?![a-z]))){0,2})", re.I)
RX_SECCION = re.compile(r"(?<![\d.])(\d{1,2})\.(\d{1,2})\s+[A-ZÁÉÍÓÚ]")
RX_MEDIO = re.compile(r"\bMedio\s+(F[ií]sico|Bi[oó]tico|Humano|Construido)\b|\bPatrimonio\b|\bPaisaje\b", re.I)
# Papel por número cuando el título no lo dice: los capítulos 1 a 4 tienen el mismo orden en todos los EIA revisados.
ROL_POR_NUMERO = {1: "descripcion_proyecto", 2: "area_influencia", 3: "linea_base", 4: "prediccion_impactos"}
# «PAS 160», o «artículo 160» solo si nombra el reglamento (si no, calza cualquier artículo de una ley).
RX_PAS = re.compile(r"\bPASM?\s*(?:N[°º]\s*)?(\d{3})\b|\bart[íi]culo\s+(1[1-6]\d)\b"
                    r"(?=.{0,60}?(?:D\.?\s?S\.?\s*(?:N[°º]\s*)?40|Reglamento\s+del\s+(?:SEIA|Sistema)|RSEIA))", re.I | re.S)
RX_INDICE_LINEA = re.compile(r"\.{5,}\s*[\dIVX]|^\s*(?:Tabla|Figura|Anexo|Ap[eé]ndice)\b.*\s\d{1,3}\s*$", re.I)

# Papel de cada capítulo, por palabras del título (primero que calce); clave = capitulo_icsara de taxonomia.md.
ROLES = [
    ("art11", r"art\.?\s*11|efectos.{0,40}caracter|circunstancias"),
    ("linea_base", r"l[ií]\s?nea\s+de\s+base"),
    ("area_influencia", r"[áa]rea\s+de\s+influencia"),
    ("prediccion_impactos", r"predicci|evaluaci[oó]n\s+de\s+impacto"),
    ("medidas", r"medidas|mitigaci|compensaci"),
    ("contingencias", r"contingencia|emergencia|prevenci[oó]n\b"),
    ("seguimiento", r"seguimiento"),
    ("normativa", r"normativa|legislaci|permisos?\s+ambientales|\bPAS\b"),
    ("compromisos_voluntarios", r"compromisos|comp\.?\s+amb"),
    ("ppdr", r"pol[ií]ticas|planes\s+de\s+desarrollo|ordenamiento"),
    ("ficha_resumen", r"ficha"),
    ("descripcion_proyecto", r"descripci"),
]

# Capítulos sin papel en el ICSARA: se muestran con su título y los agentes no los leen. Sin esto, el Resumen
# Ejecutivo heredaba «art11» y el Listado de profesionales «prediccion_impactos» por palabras de su primera página.
RX_SIN_PAPEL = re.compile(r"resumen\s+ejecutivo|profesionales|negociaci|bibliograf|glosario|referencias", re.I)


# Componentes (claves de taxonomia.md) reconocibles en el texto de un EIA.
TEMAS = {
    "calidad_aire": r"calidad\s+del\s+aire|\bMP\s?10\b|\bMP\s?2[,.]5\b|emisiones\s+atmosf",
    "ruido_vibraciones": r"\bruido|vibraci|tronadura",
    "flora_vegetacion": r"\bflora\b|vegetaci[oó]n|formaci[oó]n\s+xerof",
    "fauna": r"\bfauna\b|anfibio|reptil|mam[ií]fero|\baves\b",
    "hidrogeologia": r"hidrogeol|acu[ií]fero|\bpozos?\b|nivel\s+fre[áa]tico",
    "aguas_superficiales": r"\bcauces?\b|quebrada|escorrent|caudal|crecida|aguas\s+superficiales",
    "suelo": r"\bsuelos?\b|capacidad\s+de\s+uso|erosi[oó]n",
    "geologia_geomorfologia": r"geol[oó]g|geomorf|botadero|relave|estabilidad\s+f[ií]sica|\bcierre\b",
    "arqueologia_patrimonio": r"arqueol|patrimonio\s+cultural|monumento",
    "paleontologia": r"paleont",
    "medio_humano": r"medio\s+humano|grupos\s+humanos|socioecon",
    "pueblos_indigenas": r"ind[ií]gena|GHPPI|\bCONADI\b",
    "vialidad_transporte": r"\bvial|tr[áa]nsito|\bcaminos?\b|transporte",
    "residuos_sustancias": r"residuos|sustancias\s+peligrosas|\bRILes?\b|aguas\s+servidas",
    "paisaje": r"\bpaisaj",
    "areas_protegidas": r"[áa]reas?\s+protegid|sitio\s+prioritario|\bSNASPE\b",
}
TEMAS_RX = {k: re.compile(v, re.I) for k, v in TEMAS.items()}


def decodificar(stem: str) -> str:
    """«Capitulo_1_Descripcio_769_n_de__00_CAP_1» -> «Capitulo 1 Descripción de / 00 CAP 1» (sin acentos perdidos)."""
    t = CODIGO.sub(lambda m: chr(int(m.group(1))) if int(m.group(1)) >= 768 else m.group(0), stem)
    t = unicodedata.normalize("NFC", t)
    return re.sub(r"\s+", " ", t.replace("__", " / ").replace("_", " ")).strip()


def id_anexo(m: re.Match) -> str:
    mayor = m.group(1).lstrip("0") or "0"
    letra = (m.group(2) or "").upper()
    menor = (m.group(3) or "").lstrip("0")
    return f"{mayor}{letra}" + (f".{menor.upper()}" if menor else "")


@dataclass
class Documento:
    doc: str                 # nombre del .txt sin extensión (identificador estable)
    titulo: str
    carpeta: str             # parte del nombre antes de «__» (zip de origen), decodificada
    tipo: str                # capitulo | seccion | anexo | apendice | documento | indice | otro
    capitulo: int | None = None
    anexo: str | None = None
    apendice: str | None = None
    portada: bool = False
    paginas: int = 0
    caracteres: int = 0
    lineas_inicio: list[int] = field(default_factory=list)
    rol: str | None = None   # papel del capítulo (clave capitulo_icsara), si se conoce
    faltante: bool = False

    def a_dict(self):
        return asdict(self)


def clasificar(stem: str) -> Documento:
    nombre = decodificar(stem)
    carpeta, _, archivo = nombre.partition(" / ") if " / " in nombre else ("", "", nombre)
    d = Documento(doc=stem, titulo=nombre.replace(" / ", " — "), carpeta=carpeta, tipo="otro",
                  portada=bool(re.search(r"portada", nombre, re.I)))
    if re.search(r"\b[ií]ndice\b", archivo, re.I) and not RX_ANEXO.search(archivo):
        d.tipo = "indice"
    for parte in (archivo, carpeta):  # el archivo manda; la carpeta completa lo que falte
        if not parte:
            continue
        if d.apendice is None and (m := RX_APEND.search(parte)):
            d.apendice = re.sub(r"(\d)([A-H])", r"\1.\2", re.sub(r"[\s\-.]+", ".", m.group(1).upper().strip()))
            if d.anexo is None and (a := re.match(r"(\d{1,2})\.([A-H])(?:\.|$)", d.apendice)):
                d.anexo = f"{a.group(1)}.{a.group(2)}"  # «Apéndice 4 A.1» es del anexo 4.A
        if d.anexo is None and (m := RX_ANEXO.search(parte)):
            d.anexo = id_anexo(m)
        if d.capitulo is None and (m := RX_CAP.search(parte)):
            d.capitulo = int(m.group(1))
    if d.tipo == "indice":
        return d
    if d.apendice and (RX_APEND.search(archivo) or not archivo):
        d.tipo = "apendice"
    elif d.anexo and RX_ANEXO.search(archivo):
        d.tipo = "anexo"
    elif d.capitulo is not None and RX_CAP.search(archivo) and not re.match(r"\s*Anexos\b", nombre, re.I):
        d.tipo = "capitulo"
    elif (m := RX_SECCION.search(archivo)) and not d.anexo:
        d.tipo, d.capitulo = "seccion", int(m.group(1))  # «01 Medio Fisico 3.1 Clima y Meteorologia»
    elif d.anexo:
        d.tipo = "anexo"
    elif d.capitulo is not None:
        d.tipo = "documento"  # documento suelto dentro de la carpeta de un capítulo (certificados, planos)
    if d.capitulo is None and d.anexo and (m := re.match(r"\d+", d.anexo)):
        d.capitulo = int(m.group())
    if d.tipo == "otro" and RX_MEDIO.search(nombre):
        d.tipo, d.rol = "seccion", "linea_base"  # «01 Medio Fisico Geologia Geom y Riesgos»
    elif d.tipo == "otro" and re.search(r"\bPAS\b|permiso", nombre, re.I):
        d.tipo, d.rol = "documento", "normativa"  # documentos sueltos de la carpeta de PAS
    return d


def rol_de_titulo(titulo: str) -> str | None:
    for rol, rx in ROLES:
        if re.search(rx, titulo, re.I):
            return rol
    return None


def paginas(texto: str) -> list[str]:
    pags = texto.split("\f")
    while len(pags) > 1 and not pags[-1].strip():
        pags.pop()
    return pags


def lineas_inicio(pags: list[str]) -> list[int]:
    """Línea (1-based) en que empieza cada página: traduce lecturas por línea (Claude, Codex) a páginas."""
    out, linea = [], 1
    for p in pags:
        out.append(linea)
        linea += p.count("\n")
    return out


def limpiar(pags: list[str]) -> list[str]:
    """Quita encabezados y pies repetidos (líneas en ≥ 40 % de las páginas) y líneas de índice o tabla de contenido.
    Sin esto, la autorreferencia domina: un anexo repite «Anexo 3B-45» en cada página."""
    if len(pags) >= 3:
        conteo = Counter(l.strip() for p in pags for l in set(p.splitlines()) if l.strip())
        repetidas = {l for l, n in conteo.items() if n >= max(3, 0.4 * len(pags))}
    else:
        repetidas = set()
    return ["\n".join(l for l in p.splitlines() if l.strip() not in repetidas and not RX_INDICE_LINEA.search(l))
            for p in pags]


def densidades(texto: str) -> dict[str, float]:
    """Menciones de cada tema por cada 10 mil caracteres."""
    n = max(len(texto), 1)
    return {k: len(rx.findall(texto)) * 10_000 / n for k, rx in TEMAS_RX.items()}


def analizar(carpeta_txt: Path) -> tuple[list[Documento], dict[str, list[str]]]:
    """Documentos del EIA y su texto limpio por página. Asigna el papel de cada capítulo por su título."""
    docs, textos = [], {}
    for txt in sorted(Path(carpeta_txt).glob("*.txt")):
        crudo = txt.read_text(encoding="utf8", errors="replace")
        pags = paginas(crudo)
        d = clasificar(txt.stem)
        d.paginas, d.caracteres, d.lineas_inicio = len(pags), len(crudo), lineas_inicio(pags)
        docs.append(d)
        textos[d.doc] = limpiar(pags)
    # papel de cada número de capítulo: por el título del archivo del capítulo (o de su carpeta)
    papel, sin_papel = {}, set()
    for d in docs:
        if d.tipo == "capitulo" and d.capitulo is not None and RX_SIN_PAPEL.search(archivo_de(d)):
            sin_papel.add(d.capitulo)
    for d in docs:
        if d.capitulo is not None and d.capitulo not in sin_papel and d.tipo in ("capitulo", "documento", "anexo", "seccion"):
            rol = rol_de_titulo(archivo_de(d) if d.tipo == "capitulo" else d.carpeta)
            if rol is None and d.tipo == "capitulo":  # «Cap 5» o «Sección A Medio Físico»: lo dice su 1.ª página
                rol = rol_de_titulo(" ".join(" ".join(textos[d.doc][:2]).split())[:1500])
            if rol and (d.tipo == "capitulo" or d.capitulo not in papel):
                papel[d.capitulo] = rol
    for d in docs:
        if d.capitulo is not None and d.rol is None and d.capitulo not in sin_papel:
            d.rol = papel.get(d.capitulo) or ROL_POR_NUMERO.get(d.capitulo)
    return docs, textos


def archivo_de(d: Documento) -> str:
    """Nombre del archivo sin la carpeta: «Carpeta — Archivo» -> «Archivo»."""
    return d.titulo.split(" — ")[-1]
