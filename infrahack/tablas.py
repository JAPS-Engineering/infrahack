#!/usr/bin/env python3
"""Consolida data/obs/<id>/*.jsonl y genera tablas en salida/<id>/.

Uso: python3 -m infrahack.tablas 2159410455 [otro_id ...]
"""
import csv
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
META_P = {}
META = ["sector", "tipo_presentacion", "tipologia", "region", "inversion_musd", "fecha_presentacion"]
CAMPOS = ["id_expediente", "proyecto"] + META + [
    "ronda", "tipo_actor", "organismo", "organismo_norm", "observante", "tipo_observante",
    "folio_doc", "archivo", "num_obs", "capitulo_icsara", "componente", "subtema", "tipo_solicitud",
    "pas", "gravedad", "reiteracion", "norma_citada", "elemento_proyecto", "pregunta_chequeo",
    "resumen", "cita", "nota", "tardio", "repetida", "extractor"]


def meta_proyectos():
    p = ROOT / "data" / "proyectos.csv"
    return {r["id_expediente"]: r for r in csv.DictReader(open(p, encoding="utf8"))} if p.exists() else {}


def _n(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


ORGANISMOS = [  # (regex sobre el emisor del oficio, nombre corto) — el primero que calce
    # nivel central (proyectos interregionales): misma entidad que su SEREMI para el perfil
    (r"Subsecretar[ií]a del Medio Ambiente|Ministerio del Medio Ambiente", "SEREMI MMA"),
    (r"Subsecretar[ií]a de Salud", "SEREMI Salud"),
    (r"^MOP\b|Ministerio de Obras P[uú]blicas", "SEREMI MOP"),
    (r"^MTT\b|Ministerio de Transportes", "SEREMI Transportes"),
    (r"^MINVU\b|Ministerio de Vivienda", "SEREMI MINVU"),
    (r"\bDGAC\b|Aeron[aá]utica Civil", "DGAC"),
    (r"Territorio Mar[ií]timo|D\.?G\.?T\.?M", "DIRECTEMAR"),
    (r"Ministerio de Transportes?\b|Subsecretar[ií]a de Transportes", "SEREMI Transportes"),
    (r"Ministerio de Energ[ií]a", "SEREMI Energia"),
    (r"Ministerio de Bienes Nacionales", "SEREMI Bienes Nacionales"),
    (r"Obras Portuarias", "DOP"),
    (r"Biodiversidad y [AÁ]reas Protegidas|\bSBAP\b", "SBAP"),
    (r"Energ[ií]a Nuclear|\bCCHEN\b", "CCHEN"),
    (r"\bDGA\b|Direcci[oó]n General de Aguas", "DGA"), (r"\bSAG\b|Agr[ií]cola y Ganadero", "SAG"),
    (r"CONAF|Corporaci[oó]n Nacional Forestal", "CONAF"), (r"Monumentos Nacionales", "CMN"),
    (r"SERNAGEOMIN|Geolog[ií]a y Miner[ií]a", "SERNAGEOMIN"), (r"CONADI", "CONADI"),
    (r"Gobernaci[oó]n Mar[ií]tima|DIRECTEMAR|Capitan[ií]a de Puerto", "DIRECTEMAR"),
    (r"Subsecretar[ií]a de Pesca", "SUBPESCA"), (r"SERNAPESCA|Nacional de Pesca", "SERNAPESCA"),
    (r"\bDOH\b|Obras Hidr[aá]ulicas?", "DOH"), (r"Vialidad", "Vialidad"),
    (r"Gobierno Regional", "GORE"), (r"Municipalidad", "Municipalidad"),
    (r"SEREMI.*Salud", "SEREMI Salud"), (r"SEREMI.*Medio Ambiente", "SEREMI MMA"),
    (r"SEREMI.*Vivienda", "SEREMI MINVU"), (r"SEREMI MOP|SEREMI.*Obras P[uú]blicas", "SEREMI MOP"),
    (r"SEREMI.*Energ[ií]a", "SEREMI Energia"), (r"SEREMI.*Agricultura", "SEREMI Agricultura"),
    (r"SEREMI.*Desarrollo Social", "SEREMI Desarrollo Social"),
    (r"SEREMI.*Transportes", "SEREMI Transportes"), (r"SEREMI.*Econom[ií]a", "SEREMI Economia"),
    (r"SEREMI.*Bienes Nacionales", "SEREMI Bienes Nacionales"), (r"SEREMI.*Miner[ií]a", "SEREMI Mineria"),
    (r"Servicios Sanitarios|\bSISS\b", "SISS"), (r"\bSEC\b|Electricidad y Combustibles", "SEC"),
    (r"SERNATUR|Turismo", "SERNATUR"), (r"Superintendencia del Medio Ambiente|\bSMA\b", "SMA"),
]


def organismo_corto(emisor, actual):
    for patron, corto in ORGANISMOS:
        if re.search(patron, emisor, re.I):
            return corto
    return actual or emisor


TIPOS_OBS = {"persona_natural", "organizacion_social", "comunidad_indigena", "municipio_autoridad", "empresa", "otro"}
REGLAS_OBS = [
    (r"persona natural|^\s*$", "persona_natural"),
    (r"comunidad ind[ií]gena|asociaci[oó]n ind[ií]gena|pueblo|aymara|atacame|diaguita|colla|mapuche|"
     r"kaw[eé]sqar|chango|lickanantay|quechua|huilliche|yag[aá]n|selk", "comunidad_indigena"),
    (r"municipalidad|concejo|gobierno regional|alcald|diputad|senador|seremi", "municipio_autoridad"),
    (r"\bs\.?\s?a\.?\b|\bspa\b|ltda|limitada|empresa|compa[ñn][ií]a", "empresa"),
    (r"junta de vecinos|sindicato|fundaci[oó]n|agrupaci[oó]n|corporaci[oó]n|cooperativa|ong\b|comit[eé]|"
     r"asociaci[oó]n|club|consejo|federaci[oó]n|organizaci[oó]n|colectivo|movimiento|centro|uni[oó]n comunal",
     "organizacion_social"),
]


def tipo_observante(nombre):
    for patron, tipo in REGLAS_OBS:
        if re.search(patron, nombre or "", re.I):
            return tipo
    return ""


def pas_lista(valor):
    """'156/157', '155,156,157', 'PAS 160', '136;137' -> [156, 157]. Solo arts. 111-160 del D.S. 40."""
    return sorted({int(x) for x in re.findall(r"(?<!\d)(1[1-6]\d)(?!\d)", str(valor or "")) if 111 <= int(x) <= 160})


def explotar_pas(filas):
    """Una fila por (observación, PAS) para tabular por artículo."""
    return [dict(f, pas_art=a) for f in filas for a in pas_lista(f["pas"])]


def normalizar(filas, ids):
    """Ajustes reproducibles sobre lo extraído por los agentes."""
    tardios = set()
    for i in ids:
        p = ROOT / "data" / "meta" / i / "relevantes.csv"
        if p.exists():
            tardios |= {r["folio"] for r in csv.DictReader(open(p, encoding="utf8")) if r.get("tardio")}
    vistos = set()
    for f in filas:
        f["tardio"] = "si" if f["folio_doc"] in tardios else ""
        f["pas"] = ";".join(str(x) for x in pas_lista(f.get("pas", "")))
        if f["tipo_actor"] == "OAECA":
            f["organismo_norm"] = organismo_corto(f["organismo"], f["organismo_norm"])
        # luminosidad (componente agregado a la taxonomía después de la extracción)
        if re.search(r"lumin|cielo", _n(f["subtema"])) and f["componente"] in ("otro", "paisaje"):
            f["componente"] = "luminosidad"
        if f["tipo_actor"] != "PAC":
            continue
        # observantes: nombre canónico de comunidades / asociaciones indígenas
        o = f["observante"]
        m = re.search(r"(?i)comunidad (?:ind[ií]gena )?atacame[ñn]a de (\w+)", o)
        if m:
            f["observante"] = f"Comunidad Atacameña de {m.group(1).capitalize()}"
            f["tipo_observante"] = "comunidad_indigena"
        elif re.search(r"(?i)consejo de pueblos atacame", o):
            f["observante"] = "Consejo de Pueblos Atacameños"
            f["tipo_observante"] = "comunidad_indigena"
        elif f["tipo_observante"] not in TIPOS_OBS or f["tipo_observante"] == "otro":
            f["tipo_observante"] = tipo_observante(o) or f["tipo_observante"] or "otro"
        # repeticiones: misma cita en la misma ronda, o párrafo de síntesis que reitera
        clave = (f["id_expediente"], f["ronda"], _n(f["cita"])[:160])
        if clave in vistos or "sintesis" in _n(f["nota"]) or "identica" in _n(f["nota"]):
            f["repetida"] = "si"
        vistos.add(clave)
    return filas


def cargar(ids):
    global META_P
    META_P = meta_proyectos()
    filas = []
    for i in ids:
        for p in sorted((ROOT / "data" / "obs" / i).glob("*.jsonl")):
            for n, linea in enumerate(p.read_text(encoding="utf8").splitlines(), 1):
                if not linea.strip():
                    continue
                try:
                    o = json.loads(linea)
                except json.JSONDecodeError as e:
                    print(f"JSON inválido {p.name}:{n}: {e}", file=sys.stderr)
                    continue
                o["id_expediente"] = i
                o.update({k: META_P.get(i, {}).get(k, "") for k in META + ["proyecto"] if META_P.get(i)})
                filas.append({c: str(o.get(c, "") or "") for c in CAMPOS})
    return filas


def conformes(ids):
    """Oficios 'conforme' (0 observaciones) desde relevantes.csv."""
    out = []
    for i in ids:
        p = ROOT / "data" / "meta" / i / "relevantes.csv"
        if p.exists():
            out += [r for r in csv.DictReader(open(p, encoding="utf8")) if r["clase"] == "CONFORME"]
    return out


def matriz(filas, fila, col, path):
    cnt = Counter((f[fila], f[col]) for f in filas)
    rs = sorted({f[fila] for f in filas}, key=lambda r: -sum(v for (a, _), v in cnt.items() if a == r))
    cs = sorted({f[col] for f in filas}, key=lambda c: -sum(v for (_, b), v in cnt.items() if b == c))
    with open(path, "w", newline="", encoding="utf8") as fh:
        w = csv.writer(fh)
        w.writerow([f"{fila} \\ {col}"] + cs + ["TOTAL"])
        for r in rs:
            vals = [cnt.get((r, c), 0) for c in cs]
            w.writerow([r] + vals + [sum(vals)])
        w.writerow(["TOTAL"] + [sum(cnt.get((r, c), 0) for r in rs) for c in cs] + [len(filas)])
    return rs, cs, cnt


def top_md(filas, clave, titulo, path, n_comp=5, n_ej=2):
    g = defaultdict(list)
    for f in filas:
        g[f[clave]].append(f)
    lineas = [f"# {titulo}\n", f"Total observaciones: {len(filas)}\n"]
    for k, obs in sorted(g.items(), key=lambda kv: -len(kv[1])):
        rondas = Counter(o["ronda"] for o in obs)
        lineas.append(f"\n## {k} — {len(obs)} observaciones "
                      f"(rondas: {', '.join(f'R{r}={n}' for r, n in sorted(rondas.items()))})\n")
        comps = Counter(o["componente"] for o in obs)
        lineas.append("| componente | n | % | subtemas frecuentes |\n|---|---:|---:|---|")
        for comp, n in comps.most_common(n_comp):
            subs = Counter(o["subtema"].strip().lower() for o in obs if o["componente"] == comp)
            lineas.append(f"| {comp} | {n} | {100 * n / len(obs):.0f}% | "
                          + "; ".join(s for s, _ in subs.most_common(4)) + " |")
        lineas.append("\nEjemplos:")
        for comp, _ in comps.most_common(3):
            for o in [o for o in obs if o["componente"] == comp][:n_ej]:
                lineas.append(f"- **{comp}** (R{o['ronda']}, {o['folio_doc']}): {o['resumen']}")
        lineas.append("")
    path.write_text("\n".join(lineas), encoding="utf8")


def contar_por_proyecto(filas, fila, path, top=None):
    """fila x proyecto: en cuántos proyectos aparece y cuántas observaciones suma."""
    g = defaultdict(lambda: {"obs": 0, "proyectos": set(), "alta": 0, "reiteracion": 0})
    for f in filas:
        d = g[f[fila]]
        d["obs"] += 1
        d["proyectos"].add(f["id_expediente"])
        d["alta"] += f["gravedad"] == "alta"
        d["reiteracion"] += f["reiteracion"] == "si"
    with open(path, "w", newline="", encoding="utf8") as fh:
        w = csv.writer(fh)
        w.writerow([fila, "observaciones", "proyectos", "obs_por_proyecto", "pct_alta", "pct_reiteracion"])
        for k, d in sorted(g.items(), key=lambda kv: -kv[1]["obs"])[:top]:
            n = d["obs"]
            w.writerow([k, n, len(d["proyectos"]), round(n / len(d["proyectos"]), 1),
                        round(100 * d["alta"] / n), round(100 * d["reiteracion"] / n)])


def normas_por_organismo(oaeca, path, top=8):
    cnt = defaultdict(Counter)
    for f in oaeca:
        for nrm in re.split(r";\s*", f["norma_citada"]):
            nrm = re.sub(r"\s+", " ", nrm).strip(" .")
            if len(nrm) > 3:
                cnt[f["organismo_norm"]][nrm] += 1
    with open(path, "w", newline="", encoding="utf8") as fh:
        w = csv.writer(fh)
        w.writerow(["organismo", "norma_o_guia", "veces"])
        for o, c in sorted(cnt.items(), key=lambda kv: -sum(kv[1].values())):
            for nrm, n in c.most_common(top):
                w.writerow([o, nrm, n])


def main(ids, nombre=None):
    filas = normalizar(cargar(ids), ids)
    if not filas:
        sys.exit("sin observaciones")
    out = ROOT / "salida" / (nombre or (ids[0] if len(ids) == 1 else "consolidado"))
    out.mkdir(parents=True, exist_ok=True)

    with open(out / "observaciones.csv", "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=CAMPOS)
        w.writeheader()
        w.writerows(filas)

    oaeca = [f for f in filas if f["tipo_actor"] == "OAECA"]
    pac = [f for f in filas if f["tipo_actor"] == "PAC"]
    pac_u = [f for f in pac if not f["repetida"]]

    if oaeca:
        matriz(oaeca, "organismo_norm", "componente", out / "organismo_x_componente.csv")
        matriz(oaeca, "organismo_norm", "capitulo_icsara", out / "organismo_x_capitulo.csv")
        matriz(oaeca, "organismo_norm", "tipo_solicitud", out / "organismo_x_tipo_solicitud.csv")
        matriz(oaeca, "organismo_norm", "gravedad", out / "organismo_x_gravedad.csv")
        matriz(oaeca, "organismo_norm", "ronda", out / "organismo_x_ronda.csv")
        matriz(oaeca, "organismo_norm", "sector", out / "organismo_x_sector.csv")
        matriz(oaeca, "componente", "capitulo_icsara", out / "componente_x_capitulo.csv")
        por_pas = explotar_pas(oaeca)
        if por_pas:
            matriz(por_pas, "pas_art", "organismo_norm", out / "pas_x_organismo.csv")
            matriz(por_pas, "pas_art", "ronda", out / "pas_x_ronda.csv")
            matriz(por_pas, "pas_art", "gravedad", out / "pas_x_gravedad.csv")
        contar_por_proyecto(oaeca, "organismo_norm", out / "organismos_resumen.csv")
        normas_por_organismo(oaeca, out / "organismo_normas.csv")
        top_md(oaeca, "organismo_norm", "Qué levanta cada OAECA", out / "top_por_organismo.md")
    if pac:
        matriz(pac_u, "tipo_observante", "componente", out / "pac_x_componente.csv")
        matriz(pac_u, "sector", "componente", out / "pac_sector_x_componente.csv")
        top_md(pac_u, "tipo_observante", "Qué levanta la PAC (sin repeticiones)", out / "pac_top.md")

    actores = [dict(f, actor=f["organismo_norm"]) for f in oaeca] + [dict(f, actor="PAC") for f in pac_u]
    matriz(actores, "actor", "componente", out / "actor_x_componente.csv")
    matriz(actores, "actor", "id_expediente", out / "actor_x_proyecto.csv")

    with open(out / "resumen.txt", "w", encoding="utf8") as fh:
        fh.write(f"proyectos: {len({f['id_expediente'] for f in filas})}\n")
        fh.write(f"observaciones OAECA: {len(oaeca)}\n")
        fh.write(f"observaciones PAC (filas): {len(pac)}  únicas: {len(pac_u)}\n")
        g = Counter(f["gravedad"] for f in oaeca)
        fh.write(f"gravedad OAECA: {dict(g)}\n")
        fh.write(f"reiteraciones OAECA: {sum(f['reiteracion'] == 'si' for f in oaeca)}\n")

    print(f"{len(filas)} observaciones ({len(oaeca)} OAECA, {len(pac)} PAC, {len(pac_u)} PAC únicas) -> {out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    nombre = None
    if "--nombre" in args:
        k = args.index("--nombre")
        nombre = args[k + 1]
        del args[k:k + 2]
    if args == ["--todos"]:
        args = sorted(p.name for p in (ROOT / "data" / "obs").iterdir() if p.is_dir() and any(p.glob("*.jsonl")))
    main(args or ["2159410455"], nombre)
