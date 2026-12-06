"""Observaciones geométricas de la ronda 1 de Penco: compromiso del texto frente a la cartografía del mismo EIA.

Regla de consistencia entre documentos (sin fuga: el umbral sale del propio EIA, no del oficio de CONAF):
el Anexo 5-2 declara una franja de seguridad de 30 m para cada bosque nativo de preservación; se mide la distancia
de cada obra del Anexo 1-2 a los rodales del Anexo 3B-17. La red hídrica solo existe desde la Adenda, así que el
chequeo de cruces (DGA-03) NO se usa en la ronda 1.

Uso: python3 -m evaluador.reparar.icsara_geo   -> salida/metodo/penco_geo/icsara_r1.jsonl
"""
from __future__ import annotations

import json
import re
from collections import defaultdict

from ..chequear import puntaje
from ..esquemas import numero
from .penco import EIA, ROOT, contexto

ANEXO = next((ROOT / "prueba" / "penco" / "eia_CONAF").glob("Anexo_5__8209_2*.txt"))
PATRON = r"franja de seguridad de (\d+)\s*metros"


def compromiso() -> tuple[float, str, int]:
    t = ANEXO.read_text(encoding="utf8")
    for n, pag in enumerate(t.split("\f"), 1):
        plano = re.sub(r"\s+", " ", pag)
        m = re.search(PATRON, plano, re.I)
        if m:
            ini = max(0, m.start() - 40)
            return float(numero(m.group(1)) or 0), plano[ini: m.end() + 60].strip(), n
    raise SystemExit("no se encontró el compromiso de franja en el Anexo 5-2")


def main() -> None:
    umbral, cita, pag = compromiso()
    ctx = contexto()
    grupos: dict[str, list[tuple[float, str]]] = defaultdict(list)
    for o in ctx["obras"]:
        if "Detalle" in o.capa or o.geom.geom_type == "Point":
            continue
        d = o.geom.distance(ctx["B"])
        if d < umbral:
            grupos[o.capa.split("/")[-1] if "Camin" not in o.capa else "Caminos internos"].append((d, o.nombre))
    filas = []
    for n, (grupo, obras) in enumerate(sorted(grupos.items(), key=lambda kv: min(d for d, _ in kv[1])), 1):
        dmin = min(d for d, _ in obras)
        detalle = "; ".join(f"{nom} a {d:.1f} m" for d, nom in sorted(obras)[:6])
        filas.append({
            "grupo": "GEO", "n": str(n), "capitulo_icsara": "descripcion_proyecto", "componente": "flora_vegetacion",
            "item_perfil": "CONAF-G01", "gravedad": "alta", "tipo": "inconsistencia",
            "observacion": (f"Se solicita al titular compatibilizar la ubicación de las obras con la franja de seguridad de "
                            f"{umbral:.0f} m que el Anexo 5-2 declara para cada bosque nativo de preservación. Según la "
                            f"cartografía del Anexo 1-2 y los rodales del Anexo 3B-17, {len(obras)} elemento(s) de «{grupo}» "
                            f"quedan dentro de esa franja ({detalle}). Debe rediseñar su trazado o justificar la diferencia, "
                            f"y actualizar la evaluación de impactos sobre la vegetación nativa."),
            "evidencia": f"«{cita}» (Anexo 5-2, p. {pag}) · distancia mínima medida {dmin:.1f} m (Anexo 1-2 KMZ frente a "
                         f"Anexo 3B-17 shp)",
            "confianza": "alta", "regla": "CONAF-G01", "estado": "falla", "s": round(puntaje(dmin, umbral, ">="), 4),
            "valor": round(dmin, 2), "umbral": umbral})
    out = ROOT / "salida" / "metodo" / "penco_geo"
    out.mkdir(parents=True, exist_ok=True)
    (out / "icsara_r1.jsonl").write_text("".join(json.dumps(f, ensure_ascii=False) + "\n" for f in filas), encoding="utf8")
    print(f"{len(filas)} observaciones geométricas (umbral {umbral} m del Anexo 5-2 p. {pag}; capas en {EIA.name})")


if __name__ == "__main__":
    main()
