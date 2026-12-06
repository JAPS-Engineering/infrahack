#!/usr/bin/env python3
"""Verifica las observaciones de los revisores simulados contra el texto del EIA.

- cita literal: los fragmentos citados en `evidencia` (entre «», “”, "") deben aparecer en eia/*.txt
  (normalizado: sin acentos, sin espacios ni puntuación). Regla tomada de evaluador/extraer_x.py
  (rama metodo-reglas): si la cita no está, no se acepta como evidencia.
- omisión dudosa: si la observación afirma que falta un Anexo/Apéndice/Figura/Tabla/Capítulo/Plano que
  el EIA sí lista en un índice (o menciona en otro lugar), se marca.

Uso:
  python3 -m infrahack.verificar_obs prueba/<caso> [--archivos sim/G*.jsonl | oficio_simulado_v2.jsonl]
Escribe <caso>/sim/verificado.jsonl (o <archivo>.verificado.jsonl) y <caso>/verificacion.json.
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

MIN_FRAG = 25  # caracteres normalizados mínimos para considerar un fragmento como cita

REF = re.compile(r"(?i)\b(anexo|ap[ée]ndice|figura|l[áa]mina|plano)s?\s+([0-9IVX]+(?:[.\-][0-9A-Za-z]+)*)")
VENTANA = 90  # caracteres alrededor de la frase de omisión donde debe estar el elemento que «falta»
OMISION = re.compile(r"(?i)no se (encontr|present|adjunt|acompa|inclu|entreg)|no existe|no est[áa]n? (en|disponible|inclu)|"
                     r"no forma[n]? parte|no (vienen|vino|fueron|fue) (adjunt|acompa|inclu|entreg)|"
                     r"falta(n)? (el|la|los|las)|omite|se omit|ausencia de|sin (el|la) (anexo|ap[ée]ndice|figura)")
INDICE = re.compile(r"(?i)[íi]ndice|contenido|tabla de contenidos")


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "", s)


def fragmentos(evidencia):
    frs = re.findall(r"«([^»]{8,})»|“([^”]{8,})”|\"([^\"]{8,})\"|(?<![A-Za-zÁÉÍÓÚáéíóúñ])'([^']{8,})'(?![A-Za-zÁÉÍÓÚáéíóúñ])",
                     evidencia or "")
    out = [next(x for x in f if x) for f in frs]
    if not out:  # sin comillas: toma el tramo antes de la referencia al archivo
        base = re.split(r"\s[—–-]\s|\(|\barchivo\b|\.txt", evidencia or "")[0]
        if len(norm(base)) >= MIN_FRAG and not OMISION.search(base):
            out = [base]
    return [f for f in out if len(norm(f)) >= MIN_FRAG]


def cargar_eia(eia_dir):
    textos = {p.name: p.read_text(encoding="utf8", errors="replace") for p in sorted(Path(eia_dir).glob("*.txt"))}
    normados = {k: norm(v) for k, v in textos.items()}
    indices = {k: v for k, v in normados.items() if INDICE.search(k)}
    # además: líneas de índice dentro de los capítulos (líneas con puntos guía o «pág.»)
    lineas_indice = norm("\n".join(l for v in textos.values() for l in v.splitlines()
                                   if re.search(r"\.{5,}|…{2,}|\bp[áa]g\.?\s*\d", l)
                                   or re.match(r"(?i)\s*(anexo|ap[ée]ndice|figura|l[áa]mina|plano)\s+[0-9IVX][\w.\-]*\s*[:.\-–]?\s{2,}\S", l)))
    return textos, normados, indices, lineas_indice


def cita_literal(fr, normados, umbral=0.8, paso=15):
    """Literal si el fragmento (o cada tramo separado por «...» o « / ») está en un mismo archivo, o si al menos
    `umbral` de sus tramos de `paso` caracteres normalizados aparecen en un mismo archivo (cortes de línea, celdas)."""
    tramos = [norm(t) for t in re.split(r"\.{3}|…|\s/\s", fr) if len(norm(t)) >= 12] or [norm(fr)]
    for t in normados.values():
        if all(tr and tr in t for tr in tramos):
            return True
    n = "".join(tramos)
    trozos = [n[k:k + paso] for k in range(0, len(n), paso)]
    return bool(n) and any(sum(len(tz) for tz in trozos if tz in t) >= umbral * len(n) for t in normados.values())


def verificar(obs, normados, indices, lineas_indice):
    ev = obs.get("evidencia", "") or ""
    texto_obs = f"{obs.get('observacion', '')} {ev}"
    frs = fragmentos(ev)
    ok = [cita_literal(f, normados) for f in frs]
    marcas = {}
    marcas["citas"] = len(frs)
    marcas["citas_literales"] = sum(ok)
    marcas["cita_no_verificada"] = bool(frs) and not all(ok)
    es_omision = obs.get("tipo") == "omision" or bool(OMISION.search(texto_obs))
    dudosas = []
    if es_omision:
        for oracion in re.split(r"(?<=[.;:])\s+", texto_obs):
            for m in OMISION.finditer(oracion):
                zona = oracion[max(0, m.start() - VENTANA): m.end() + VENTANA]
                for tipo, cod in set(REF.findall(zona)):
                    clave = norm(f"{tipo} {cod}")
                    if any(clave in t for t in indices.values()) or clave in lineas_indice:
                        dudosas.append(f"{tipo} {cod}: listado en índice")
                    elif any(clave in norm(nombre) for nombre in normados):
                        dudosas.append(f"{tipo} {cod}: existe como archivo en eia/")
        dudosas = sorted(set(dudosas))
    marcas["es_omision"] = es_omision
    marcas["omision_dudosa"] = dudosas
    return marcas


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("caso")
    ap.add_argument("--archivos", nargs="*", help="jsonl a verificar (relativos al caso); por defecto sim/G*.jsonl")
    a = ap.parse_args()
    caso = Path(a.caso)
    textos, normados, indices, lineas_indice = cargar_eia(caso / "eia")
    archivos = [caso / f for f in a.archivos] if a.archivos else sorted((caso / "sim").glob("G*.jsonl"))
    if not archivos:
        sys.exit("sin archivos")
    todas, resumen = [], {}
    for arch in archivos:
        filas = [json.loads(l) for l in arch.read_text(encoding="utf8").splitlines() if l.strip()]
        for o in filas:
            o.setdefault("id", f"{arch.stem.split('_')[0]}-{o.get('n', '?')}")
            o["verificacion"] = verificar(o, normados, indices, lineas_indice)
            if o["verificacion"]["cita_no_verificada"] or o["verificacion"]["omision_dudosa"]:
                o["confianza_original"] = o.get("confianza", "")
                o["confianza"] = "baja"
        todas += filas
        c = sum(o["verificacion"]["citas"] for o in filas)
        lit = sum(o["verificacion"]["citas_literales"] for o in filas)
        resumen[arch.name] = {"observaciones": len(filas), "citas": c, "citas_literales": lit,
                              "pct_literal": round(100 * lit / c, 1) if c else None,
                              "sin_cita_entre_comillas": sum(1 for o in filas if not o["verificacion"]["citas"]),
                              "obs_cita_no_verificada": sum(o["verificacion"]["cita_no_verificada"] for o in filas),
                              "omisiones": sum(o["verificacion"]["es_omision"] for o in filas),
                              "omisiones_dudosas": sum(bool(o["verificacion"]["omision_dudosa"]) for o in filas)}
    salida = (caso / "sim" / "verificado.jsonl") if not a.archivos else archivos[0].with_suffix(".verificado.jsonl")
    salida.write_text("".join(json.dumps(o, ensure_ascii=False) + "\n" for o in todas), encoding="utf8")
    tot = {k: sum(r[k] or 0 for r in resumen.values()) for k in ("observaciones", "citas", "citas_literales",
                                                                 "obs_cita_no_verificada", "omisiones", "omisiones_dudosas")}
    tot["pct_literal"] = round(100 * tot["citas_literales"] / tot["citas"], 1) if tot["citas"] else None
    (caso / ("verificacion.json" if not a.archivos else f"verificacion_{archivos[0].stem}.json")).write_text(
        json.dumps({"total": tot, "por_archivo": resumen}, ensure_ascii=False, indent=1), encoding="utf8")
    for k, r in resumen.items():
        print(f"  {k:55s} {r}")
    print("TOTAL", tot)
    for o in todas:
        if o["verificacion"]["omision_dudosa"]:
            print("  omisión dudosa", o["id"], o["verificacion"]["omision_dudosa"][:3])


if __name__ == "__main__":
    main()
