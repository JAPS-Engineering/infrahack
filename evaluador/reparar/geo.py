"""Capas del proyecto en UTM (m): obras desde el KML del EIA y bosque de preservación desde el shapefile de flora.

Real (Penco, EIA 2161730166): obras del Anexo 1-2 (KMZ Proyecto DMEAPCTR) y rodales de «Bosque de preservación»
del Anexo 3B-17 (Uso_Suelo-Plantas). Ilustrativo: la línea de flujo (el EIA no trae la red de drenaje en capas);
se marca ``ilustrativo=True`` y se informa aparte.
"""
from __future__ import annotations

import glob
from dataclasses import dataclass, field
from pathlib import Path

import defusedxml.ElementTree as ET
import shapefile
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon, shape
from shapely.geometry.base import BaseGeometry
from shapely.ops import nearest_points, transform, unary_union

KML_NS = {"k": "http://www.opengis.net/kml/2.2"}


@dataclass
class Elemento:
    id: str
    capa: str
    nombre: str
    geom: BaseGeometry
    fijo: bool = False
    ilustrativo: bool = False
    atributos: dict[str, object] = field(default_factory=dict)


def _coords(texto: str) -> list[tuple[float, float]]:
    return [(float(c.split(",")[0]), float(c.split(",")[1])) for c in texto.split()]


def leer_kml(ruta: Path, epsg: int = 32718) -> list[Elemento]:
    tr = Transformer.from_crs(4326, epsg, always_xy=True).transform
    root = ET.parse(ruta).getroot()
    out: list[Elemento] = []

    def walk(el, ruta_capa: list[str]) -> None:
        for f in el.findall("k:Folder", KML_NS) + el.findall("k:Document", KML_NS):
            nombre = f.findtext("k:name", default="", namespaces=KML_NS).strip()
            for pm in f.findall("k:Placemark", KML_NS):
                pn = pm.findtext("k:name", default="", namespaces=KML_NS).strip()
                for g in pm.iter():
                    tag = g.tag.split("}")[1]
                    geo: BaseGeometry
                    if tag == "LineString":
                        geo = LineString(_coords(g.findtext("k:coordinates", default="", namespaces=KML_NS)))
                    elif tag == "Polygon":
                        anillo = g.find(".//k:outerBoundaryIs//k:coordinates", KML_NS)
                        if anillo is None or not anillo.text:
                            continue
                        geo = Polygon(_coords(anillo.text))
                    elif tag == "Point":
                        geo = Point(_coords(g.findtext("k:coordinates", default="", namespaces=KML_NS))[0])
                    else:
                        continue
                    capa = "/".join([*ruta_capa[-1:], nombre])
                    out.append(Elemento(f"O{len(out) + 1:04d}", capa, pn, transform(tr, geo)))
            walk(f, [*ruta_capa, nombre])

    walk(root, [])
    return out


def leer_bosque(shp: Path, campo: str = "Form_veg", valor: str = "preserv") -> list[Elemento]:
    r = shapefile.Reader(str(shp))
    out = []
    for sh, rec in zip(r.shapes(), r.records(), strict=True):
        if sh is None or rec is None:
            continue
        d = rec.as_dict()
        if valor in str(d.get(campo, "")).lower():
            out.append(Elemento(f"B{len(out) + 1:02d}", "Bosque de preservación", str(d.get("Asoc_veg", "")),
                                shape(dict(sh.__geo_interface__)), fijo=True,
                                atributos={k: d[k] for k in ("Sup_ha", "Singularid", "Tipo_Fores") if k in d}))
    return out


def capas_penco(base: Path) -> tuple[list[Elemento], list[Elemento]]:
    kml = Path(glob.glob(str(base / "*DMEAPCTR.kml"))[0])
    shp = Path(glob.glob(str(base / "*Uso_Suelo-Plantas.shp"))[0])
    return leer_kml(kml), leer_bosque(shp)


def linea_flujo_ilustrativa(obra: BaseGeometry, bosque: BaseGeometry, cabecera_m: float = 25.0,
                            largo: float = 220.0) -> Elemento:
    """Quebrada ILUSTRATIVA (el EIA no trae la red de drenaje en capas).

    Supuesto explícito: nace a ``cabecera_m`` del borde del bosque, frente al punto más cercano de la obra, y baja
    alejándose del bosque. Con la cabecera dentro de la franja de 30 m, rodearla obliga a entrar a la franja.
    """
    p_bosque, p_obra = nearest_points(bosque, obra)
    dx, dy = p_obra.x - p_bosque.x, p_obra.y - p_bosque.y
    n = (dx**2 + dy**2) ** 0.5
    if n < 1e-6:  # obra pegada al bosque: dirección hacia el centro de la obra
        c = obra.centroid
        dx, dy = c.x - p_bosque.x, c.y - p_bosque.y
        n = (dx**2 + dy**2) ** 0.5 or 1.0
    ux, uy = dx / n, dy / n
    x0, y0 = p_bosque.x + cabecera_m * ux, p_bosque.y + cabecera_m * uy
    linea = LineString([(x0, y0), (x0 + largo * ux, y0 + largo * uy)])
    return Elemento("Q01", "Red de drenaje (ilustrativa)", "quebrada ilustrativa", linea, fijo=True, ilustrativo=True)


def union(elementos: list[Elemento]) -> BaseGeometry:
    return unary_union([e.geom for e in elementos])
