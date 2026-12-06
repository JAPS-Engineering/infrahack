"""Cerebro gbrain: Markdown desde el OCR, enlaces tipados y llamadas a gbrain (con un gbrain falso)."""
import csv
import json
import re
import stat

import pytest

import cerebro


@pytest.fixture
def datos(tmp_path, monkeypatch):
    data = tmp_path / "data"
    meta = data / "meta" / "111"
    meta.mkdir(parents=True)
    (meta / "meta.json").write_text(json.dumps({
        "id_expediente": "111", "proyecto": "Mina Prueba", "tipo_presentacion": "EIA", "titular": "Minera SpA",
        "region": "Región de Atacama", "comuna": "Copiapó", "fecha_presentacion": "03/03/2020"}), encoding="utf8")
    filas = [
        {"tipo": "Oficio pronunciamiento con observaciones al EIA", "folio": "2020-1-10", "numero": "37",
         "emisor": "Corporación Nacional Forestal, Región de Atacama", "fecha": "03/08/2020 17:52:13",
         "url": "https://seia.sea.gob.cl/x", "clase": "OBSERVACIONES", "ronda": "1", "tardio": "",
         "archivos": "r1_OBS_conaf r1_OBS_conaf_anexo1"},
        {"tipo": "ICSARA", "folio": "2020-1-20", "numero": "", "emisor": "Servicio Evaluación Ambiental, III Región",
         "fecha": "10/09/2020", "url": "", "clase": "ICSARA", "ronda": "1", "tardio": "", "archivos": "r1_ICSARA"},
        {"tipo": "Oficio", "folio": "2020-1-30", "numero": "", "emisor": "DGA, Región de Atacama", "fecha": "",
         "url": "", "clase": "OBSERVACIONES", "ronda": "1", "tardio": "", "archivos": ""},
    ]
    with open(meta / "relevantes.csv", "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(filas[0]))
        w.writeheader()
        w.writerows(filas)
    texto = data / "text" / "111"
    texto.mkdir(parents=True)
    (texto / "r1_OBS_conaf.txt").write_text("ORD. 37\n\n\n\nVer [[nota]]   \fSegunda página\f", encoding="utf8")
    (texto / "r1_OBS_conaf_anexo1.txt").write_text("Anexo", encoding="utf8")
    (texto / "r1_ICSARA.txt").write_text("1. Aclarar la línea de base", encoding="utf8")
    (texto / "ocr.log").write_text("r1_OBS_conaf\tinkling\n", encoding="utf8")
    eia = data / "eia" / "111" / "txt"
    eia.mkdir(parents=True)
    (eia / "00_Cap_3_Li_769_nea_de_Base.txt").write_text("Línea de base\fflora", encoding="utf8")
    cerebro_dir = tmp_path / "cerebro"
    monkeypatch.setattr(cerebro, "DATA", data)
    monkeypatch.setattr(cerebro, "CEREBRO", cerebro_dir)
    monkeypatch.setattr(cerebro, "GBRAIN_HOME", tmp_path / "gbrain")
    return cerebro_dir


@pytest.mark.parametrize(("emisor", "esperado"), [
    ("CONAF, Región de Antofagasta", ("CONAF", "Región de Antofagasta")),
    ("Corporación Nacional Forestal, Región de Atacama", ("CONAF", "Región de Atacama")),
    ("Secretaría Regional Ministerial de Salud, Región de Atacama", ("SEREMI Salud", "Región de Atacama")),
    ("SEREMI de Desarrollo Social Y Familia Región de Atacama", ("SEREMI Desarrollo Social", "Región de Atacama")),
    ("Servicio Evaluación Ambiental, II Región de Antofagasta", ("SEA", "II Región de Antofagasta")),
    ("Corporación Nacional de Desarrollo Indígena", ("CONADI", "")),
    ("Ilustre Municipalidad de Copiapó", ("Municipalidad", "Ilustre Municipalidad de Copiapó")),
    ("Gobierno Regional, Región de Atacama", ("GORE", "Región de Atacama")),
    ("", ("Sin emisor", "")),
])
def test_organismo_usa_los_nombres_cortos_de_tablas(emisor, esperado):
    assert cerebro.organismo(emisor) == esperado


def test_titulo_y_slug_reparan_acentos_del_nombre_de_archivo():
    assert cerebro.titulo_archivo("00_Cap_3_Li_769_nea_de_Base") == "00 Cap 3 Línea de Base"
    assert cerebro.slug("00 Cap 3 Línea de Base") == "00-cap-3-linea-de-base"


def test_paginas_md_numera_paginas_y_neutraliza_wikilinks_del_ocr():
    md, n = cerebro.paginas_md("uno [[x]]\fdos\f")
    assert n == 2
    assert "## Página 1" in md and "## Página 2" in md
    assert "[[" not in md


def test_generar_escribe_paginas_con_enlaces_que_resuelven(datos):
    cerebro.generar(["111"], con_eia=True)
    doc = (datos / "documentos" / "111" / "r1-obs-conaf.md").read_text(encoding="utf8")
    assert doc.startswith("---\ntype: \"documento\"")
    assert '"fecha": ' not in doc and 'fecha: "2020-08-03"' in doc
    assert 'date: "2020-08-03"' in doc  # gbrain lint exige una fecha en el frontmatter (missing-created)
    assert 'ocr: "inkling"' in doc and "paginas: 2" in doc
    assert "- pertenece_a [[proyectos/111]]" in doc and "- emitido_por [[organismos/conaf]]" in doc
    anexo = (datos / "documentos" / "111" / "r1-obs-conaf-anexo1.md").read_text(encoding="utf8")
    assert "- anexo_de [[documentos/111/r1-obs-conaf]]" in anexo
    proyecto = (datos / "proyectos" / "111.md").read_text(encoding="utf8")
    assert "- evaluado_por [[organismos/conaf]]" in proyecto and "- evaluado_por [[organismos/sea]]" in proyecto
    assert "organismos/dga" not in proyecto  # sin archivos descargados no hay pronunciamiento que enlazar
    assert "[[eia/111/00-cap-3-linea-de-base]]" in proyecto
    assert 'date: "2020-03-03"' in proyecto
    organismo = (datos / "organismos" / "conaf.md").read_text(encoding="utf8")
    assert 'date: "2020-08-03"' in organismo
    for pagina in datos.rglob("*.md"):
        assert re.search(r'^date: "\d{4}-\d{2}-\d{2}"$', pagina.read_text(encoding="utf8"), re.M), pagina
    assert "- se_pronuncio_en [[proyectos/111]]\n" in organismo  # la línea termina en el enlace: arista tipada
    paginas = {str(p.relative_to(datos).with_suffix("")) for p in datos.rglob("*.md")}
    destinos = {t for p in datos.rglob("*.md") for t in re.findall(r"\[\[([^\]|]+)\]\]", p.read_text(encoding="utf8"))}
    assert destinos <= paginas


def test_expediente_sin_metadatos_toma_la_fecha_del_primer_documento(datos):
    (cerebro.DATA / "meta" / "111" / "meta.json").write_text(json.dumps({"id_expediente": "111", "proyecto": ""}))
    cerebro.generar(["111"])
    proyecto = (datos / "proyectos" / "111.md").read_text(encoding="utf8")
    assert 'date: "2020-08-03"' in proyecto
    assert "Expediente SEIA 111.\n" in proyecto  # sin «de ,  ()» cuando faltan titular y región


def test_generar_es_idempotente(datos):
    assert cerebro.generar(["111"], con_eia=True) > 0
    assert cerebro.generar(["111"], con_eia=True) == 0


@pytest.fixture
def gbrain_falso(tmp_path, monkeypatch):
    """Ejecutable que registra argumentos y GBRAIN_HOME; `dream --json` responde un CycleReport mínimo."""
    log = tmp_path / "llamadas.jsonl"
    exe = tmp_path / "bin" / "gbrain"
    exe.parent.mkdir()
    exe.write_text(f"""#!/usr/bin/env python3
import json, os, sys
open({str(log)!r}, "a").write(json.dumps({{"args": sys.argv[1:], "home": os.environ.get("GBRAIN_HOME")}}) + "\\n")
if sys.argv[1:3] == ["init", "--pglite"]:
    d = os.path.join(os.environ["GBRAIN_HOME"], ".gbrain"); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "config.json"), "w").write("{{}}")
home = os.path.join(os.environ.get("GBRAIN_HOME", ""), ".gbrain")
pack = os.path.join(home, "schema-packs", "seia", "pack.json")
if sys.argv[1:3] == ["schema", "fork"]:
    os.makedirs(os.path.dirname(pack), exist_ok=True)
    json.dump({{"page_types": [], "link_types": []}}, open(pack, "w"))
if sys.argv[1:3] == ["schema", "use"]:
    json.dump({{"schema_pack": sys.argv[3]}}, open(os.path.join(home, "config.json"), "w"))
if sys.argv[1:3] in (["schema", "add-type"], ["schema", "add-link-type"]):
    d = json.load(open(pack)); d["page_types" if sys.argv[2] == "add-type" else "link_types"].append({{"name": sys.argv[3]}})
    json.dump(d, open(pack, "w"))
if sys.argv[1] == "dream":
    print(json.dumps({{"status": "ok", "phases": [{{"phase": "lint", "status": "ok", "summary": "0 issues"}}]}}))
""", encoding="utf8")
    exe.chmod(exe.stat().st_mode | stat.S_IEXEC)
    monkeypatch.setenv("PATH", f"{exe.parent}:{__import__('os').environ['PATH']}")
    monkeypatch.delenv("CEREBRO_EMBED", raising=False)
    return lambda: [json.loads(linea) for linea in log.read_text(encoding="utf8").splitlines()]


def test_gbrain_init_import_y_dream_en_su_propio_home(datos, gbrain_falso, tmp_path):
    assert cerebro.main(["111", "--gbrain", "--dream"]) == 0
    assert cerebro.main(["111", "--gbrain"]) == 0  # segunda vez: no repite init
    llamadas = gbrain_falso()
    args = [c["args"] for c in llamadas]
    assert args[0] == ["init", "--pglite", "--non-interactive", "--db-only", "--no-embedding"]
    assert ["config", "set", "line_grammar.enabled", "true"] in args
    assert ["schema", "fork", "gbrain-base-v2", "seia"] in args and ["schema", "use", "seia"] in args
    assert ["schema", "add-type", "organismo", "--primitive", "entity", "--prefix", "organismos/", "--expert"] in args
    assert ["schema", "add-link-type", "evaluado_por", "--page-type", "proyecto", "--target-type", "organismo",
            "--inverse", "se_pronuncio_en"] in args
    # el esquema se arma una sola vez aunque iniciar() corra en cada llamada
    assert sum(a[:2] == ["schema", "add-type"] for a in args) == len(cerebro.TIPOS)
    assert sum(a[:2] == ["schema", "add-link-type"] for a in args) == len(cerebro.VERBOS)
    assert args.index(["schema", "use", "seia"]) < args.index(["import", str(datos.resolve()), "--no-embed"])
    assert args.count(["import", str(datos.resolve()), "--no-embed"]) == 2
    assert ["dream", "--dir", str(datos.resolve()), "--json"] in args
    assert sum(a[0] == "init" for a in args) == 1
    assert {c["home"] for c in llamadas} == {str((tmp_path / "gbrain").resolve())}
    informes = list((tmp_path / "gbrain" / "dream").glob("*.json"))
    assert len(informes) == 1 and json.loads(informes[0].read_text())["status"] == "ok"


def test_init_fallido_a_medias_se_repite_con_force(datos, gbrain_falso, tmp_path):
    config = tmp_path / "gbrain" / ".gbrain" / "config.json"
    config.parent.mkdir(parents=True)
    config.write_text("{}")  # lo que deja un init que falló después de escribir la configuración
    assert cerebro.main(["111", "--gbrain"]) == 0
    assert gbrain_falso()[0]["args"][-1] == "--force"
    assert (tmp_path / "gbrain" / ".cerebro-iniciado").exists()


def test_sin_gbrain_genera_markdown_y_no_falla(datos, monkeypatch, capsys):
    monkeypatch.setattr(cerebro, "ejecutable", lambda: None)
    assert cerebro.main(["111", "--gbrain", "--dream"]) == 0
    assert cerebro.main(["dream"]) == 0
    assert (datos / "proyectos" / "111.md").exists()
    assert "gbrain no está instalado" in capsys.readouterr().err
