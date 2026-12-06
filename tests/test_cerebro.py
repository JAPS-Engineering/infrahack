"""Cerebro gbrain: Markdown desde el OCR, enlaces tipados y llamadas a gbrain (con un gbrain falso)."""
import csv
import json
import re
import stat

import pytest

from infrahack import cerebro


@pytest.fixture(autouse=True)
def entorno_limpio(monkeypatch):
    """cerebro carga .env al importarse: las pruebas no deben ver la clave de inkling ni modos de la máquina."""
    for var in ("OPENAI_API_KEY", "OPENAI_BASE_URL", "INKLING_MODEL", "CEREBRO_LOCAL", "CEREBRO_CHAT",
                "CEREBRO_EMBED_CPU", "LITELLM_BASE_URL", "LITELLM_API_KEY", "LLAMA_SERVER_BASE_URL"):
        monkeypatch.delenv(var, raising=False)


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
open({str(log)!r}, "a").write(json.dumps({{"args": sys.argv[1:], "home": os.environ.get("GBRAIN_HOME"),
                                         "llama": os.environ.get("LLAMA_SERVER_BASE_URL"),
                                         "litellm": [os.environ.get("LITELLM_BASE_URL"), os.environ.get("LITELLM_API_KEY")],
                                         "openai": os.environ.get("OPENAI_API_KEY"), "cwd": os.getcwd()}}) + "\\n")
if sys.argv[1:3] == ["init", "--pglite"]:
    d = os.path.join(os.environ["GBRAIN_HOME"], ".gbrain"); os.makedirs(d, exist_ok=True)
    c = os.path.join(d, "config.json")
    cfg = json.load(open(c)) if os.path.exists(c) else {{}}
    if "--embedding-model" in sys.argv:
        cfg["embedding_model"] = sys.argv[sys.argv.index("--embedding-model") + 1]
    json.dump(cfg, open(c, "w"))
home = os.path.join(os.environ.get("GBRAIN_HOME", ""), ".gbrain")
pack = os.path.join(home, "schema-packs", "seia", "pack.json")
if sys.argv[1:3] == ["schema", "fork"]:
    os.makedirs(os.path.dirname(pack), exist_ok=True)
    json.dump({{"page_types": [], "link_types": []}}, open(pack, "w"))
if sys.argv[1:3] == ["schema", "use"]:
    c = os.path.join(home, "config.json"); cfg = json.load(open(c)); cfg["schema_pack"] = sys.argv[3]
    json.dump(cfg, open(c, "w"))
if sys.argv[1:3] in (["schema", "add-type"], ["schema", "add-link-type"]):
    d = json.load(open(pack)); item = {{"name": sys.argv[3]}}
    if "--page-type" in sys.argv:
        item["inference"] = {{"page_type": sys.argv[sys.argv.index("--page-type") + 1],
                             "target_type": sys.argv[sys.argv.index("--target-type") + 1]}}
    d["page_types" if sys.argv[2] == "add-type" else "link_types"].append(item)
    json.dump(d, open(pack, "w"))
if sys.argv[1:3] == ["schema", "remove-link-type"]:
    d = json.load(open(pack)); d["link_types"] = [v for v in d["link_types"] if v["name"] != sys.argv[3]]
    json.dump(d, open(pack, "w"))
if sys.argv[1] == "dream":
    print(json.dumps({{"status": "ok", "phases": [{{"phase": "lint", "status": "ok", "summary": "0 issues"}}]}}))
""", encoding="utf8")
    exe.chmod(exe.stat().st_mode | stat.S_IEXEC)
    monkeypatch.setenv("PATH", f"{exe.parent}:{__import__('os').environ['PATH']}")
    monkeypatch.delenv("CEREBRO_LOCAL", raising=False)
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


def test_preset_con_chat_local_sirve_embeddings_y_chat_sin_razonamiento(datos, monkeypatch):
    monkeypatch.setenv("CEREBRO_CHAT", "local")
    ini = cerebro.preset().read_text(encoding="utf8")
    assert ("[qwen3-embedding]\nn-gpu-layers = 99\nhf-repo = Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0\n"
            "embeddings = true\npooling = last") in ini
    assert "[qwen3.5-9b]" in ini and "reasoning = off" in ini


def test_modo_local_configura_embeddings_y_chat_de_llama_server(datos, gbrain_falso, monkeypatch):
    monkeypatch.setenv("CEREBRO_LOCAL", "1")
    monkeypatch.setenv("CEREBRO_CHAT", "local")
    monkeypatch.setattr(cerebro, "servidor_arriba", lambda: True)
    assert cerebro.main(["111", "--gbrain", "--dream"]) == 0
    monkeypatch.delenv("CEREBRO_LOCAL")  # la segunda vez el modo de embeddings sale de la configuración del cerebro
    assert cerebro.main(["111", "--gbrain"]) == 0
    llamadas = gbrain_falso()
    args = [c["args"] for c in llamadas]
    assert args[0] == ["init", "--pglite", "--non-interactive", "--db-only",
                       "--embedding-model", "llama-server:qwen3-embedding", "--embedding-dimensions", "1024"]
    assert sum(a[0] == "init" for a in args) == 1
    for clave in cerebro.TIERS:
        assert args.count(["config", "set", clave, "llama-server:qwen3.5-9b"]) == 1
    assert args.count(["import", str(datos.resolve())]) == 2  # con embeddings: sin --no-embed
    assert ["embed", "--stale", "--catch-up"] in args
    assert {c["llama"] for c in llamadas} == {"http://127.0.0.1:8090/v1"}


def test_pasar_a_modo_local_un_cerebro_ya_importado_reinicia_sin_db_only(datos, gbrain_falso, monkeypatch):
    monkeypatch.setattr(cerebro, "servidor_arriba", lambda: True)
    assert cerebro.main(["111", "--gbrain"]) == 0
    monkeypatch.setenv("CEREBRO_LOCAL", "1")
    assert cerebro.main(["111", "--gbrain"]) == 0
    inits = [c["args"] for c in gbrain_falso() if c["args"][0] == "init"]
    assert inits[0][-1] == "--no-embedding"
    assert inits[1] == ["init", "--pglite", "--non-interactive", "--embedding-model", "llama-server:qwen3-embedding",
                        "--embedding-dimensions", "1024", "--force"]


def test_servidor_local_levanta_llama_server_y_lo_apaga(datos, tmp_path, monkeypatch):
    import os
    import socket

    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        puerto = s.getsockname()[1]
    falso = tmp_path / "bin2" / "llama-server"
    falso.parent.mkdir()
    falso.write_text("""#!/usr/bin/env python3
import http.server, sys
puerto = int(sys.argv[sys.argv.index("--port") + 1])
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"data": []}')
    def log_message(self, *a):
        pass
http.server.HTTPServer(("127.0.0.1", puerto), H).serve_forever()
""", encoding="utf8")
    falso.chmod(falso.stat().st_mode | stat.S_IEXEC)
    monkeypatch.setenv("PATH", f"{falso.parent}:{os.environ['PATH']}")
    monkeypatch.setenv("CEREBRO_LOCAL", "1")
    monkeypatch.setattr(cerebro, "LLAMA_URL", f"http://127.0.0.1:{puerto}")
    assert not cerebro.servidor_arriba()
    with cerebro.servidor_local(espera=20):
        assert cerebro.servidor_arriba()
    assert not cerebro.servidor_arriba()  # lo apagó al salir: la GPU queda libre


def test_chat_con_inkling_y_embeddings_locales_sin_modelo_de_chat_en_la_gpu(datos, gbrain_falso, monkeypatch):
    monkeypatch.setenv("OPENAI_BASE_URL", "https://inkling.example/v1/")
    monkeypatch.setenv("OPENAI_API_KEY", "clave-de-prueba")
    monkeypatch.setenv("INKLING_MODEL", "inkling-2-mini")
    monkeypatch.setenv("CEREBRO_CHAT", "inkling")
    monkeypatch.setenv("CEREBRO_LOCAL", "1")
    monkeypatch.setattr(cerebro, "servidor_arriba", lambda: True)
    assert cerebro.main(["111", "--gbrain"]) == 0
    llamadas = gbrain_falso()
    args = [c["args"] for c in llamadas]
    for clave in cerebro.TIERS:
        assert ["config", "set", clave, "litellm:inkling-2-mini"] in args
    assert not any("llama-server:qwen3.5-9b" in a for a in args)
    assert "--embedding-model" in args[0] and "llama-server:qwen3-embedding" in args[0]
    assert {tuple(c["litellm"]) for c in llamadas} == {("https://inkling.example/v1", "clave-de-prueba")}
    ini = cerebro.preset().read_text(encoding="utf8")
    assert "[qwen3-embedding]" in ini and "qwen3.5-9b" not in ini


def test_embeddings_en_cpu_dejan_la_gpu_libre(datos, monkeypatch):
    monkeypatch.setenv("CEREBRO_EMBED_CPU", "1")
    assert "[qwen3-embedding]\nn-gpu-layers = 0\n" in cerebro.preset().read_text(encoding="utf8")


def test_por_defecto_solo_conexiones_sin_llm_ni_clave_hacia_gbrain(datos, gbrain_falso, monkeypatch, tmp_path):
    monkeypatch.setenv("OPENAI_BASE_URL", "https://inkling.example/v1")
    monkeypatch.setenv("OPENAI_API_KEY", "clave-de-prueba")  # la carga .env; gbrain no debe verla ni usarla
    assert cerebro.main(["111", "--gbrain", "--dream"]) == 0
    llamadas = gbrain_falso()
    args = [c["args"] for c in llamadas]
    assert not any(a[:2] == ["config", "set"] and a[2] in cerebro.TIERS for a in args)
    assert {c["openai"] for c in llamadas} == {None}
    assert {c["cwd"] for c in llamadas} == {str(tmp_path / "gbrain")}  # lejos del .env del repo
    assert ["transcripts", "archive", "off"] in args and ["config", "set", "maintenance.auto", "false"] in args
    assert "--no-embedding" in args[0]


def test_datos_grafo_lee_nodos_y_relaciones_tipadas_del_markdown(datos):
    cerebro.generar(["111"], con_eia=True)
    d = cerebro.datos_grafo()
    por_id = {n["id"]: n for n in d["nodes"]}
    doc = por_id["documentos/111/r1-obs-conaf"]
    assert doc["tipo"] == "documento" and doc["clase"] == "OBSERVACIONES" and doc["fecha"] == "2020-08-03"
    assert doc["md"] == "../cerebro/documentos/111/r1-obs-conaf.md"
    assert por_id["proyectos/111"]["corto"] == "Mina Prueba"
    verbos = {(a["s"], a["verbo"], a["t"]) for a in d["links"]}
    assert ("documentos/111/r1-obs-conaf", "emitido_por", "organismos/conaf") in verbos
    assert ("proyectos/111", "evaluado_por", "organismos/conaf") in verbos
    assert not any(a["verbo"] == "se_pronuncio_en" for a in d["links"])  # inversa de evaluado_por: no se duplica
    assert all(a["t"] in por_id for a in d["links"])


def test_version_del_cerebro_cambia_al_agregar_o_borrar_paginas(datos):
    cerebro.generar(["111"])
    v0 = cerebro.version_cerebro()
    extra = datos / "documentos" / "111" / "zz.md"
    extra.write_text('---\ntype: "documento"\ntitle: "x"\n---\n', encoding="utf8")
    v1 = cerebro.version_cerebro()
    extra.unlink()
    assert v0 != v1 and cerebro.version_cerebro() == v0


def test_visor_sirve_html_version_datos_y_texto(datos):
    import threading
    import urllib.request

    cerebro.generar(["111"])
    servidor = cerebro.http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), cerebro.functools.partial(cerebro._Visor, directory=str(datos.parent)))
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{servidor.server_address[1]}"
    try:
        assert b"Cerebro SEIA" in urllib.request.urlopen(base + "/grafo/").read()
        version = json.loads(urllib.request.urlopen(base + "/grafo/version").read())["version"]
        assert version == cerebro.version_cerebro()
        d = json.loads(urllib.request.urlopen(base + "/grafo/datos.json").read())
        assert any(n["id"] == "proyectos/111" for n in d["nodes"])
        r = urllib.request.urlopen(base + "/cerebro/organismos/conaf.md")
        assert r.headers["Content-Type"].startswith("text/plain") and b"# CONAF" in r.read()
    finally:
        servidor.shutdown()
        servidor.server_close()


def test_organismo_con_regla_explica_la_normalizacion():
    corto, sede, regla = cerebro.organismo_con_regla("Secretaría Regional Ministerial de Salud, Región de Atacama")
    assert (corto, sede) == ("SEREMI Salud", "Región de Atacama")
    assert regla.startswith("«Secretaría Regional Ministerial» se abrevia SEREMI;") and "tablas.py" in regla
    assert "cerebro.py" in cerebro.organismo_con_regla("Servicio Evaluación Ambiental, III Región")[2]
    assert "ninguna regla" in cerebro.organismo_con_regla("Subsecretaría de Agricultura")[2]
    assert cerebro.organismo_con_regla("")[2] == "el SEIA no registra emisor para este documento"


def test_cada_relacion_lleva_su_motivo_en_el_markdown_y_en_el_grafo(datos):
    cerebro.generar(["111"], con_eia=True)
    doc = (datos / "documentos" / "111" / "r1-obs-conaf.md").read_text(encoding="utf8")
    assert "## Por qué se conecta" in doc
    assert ("- emitido_por organismos/conaf: el SEIA registra como emisor «Corporación Nacional Forestal, Región de Atacama»"
            in doc)
    seccion = doc.split("## Por qué se conecta", 1)[1].split("## Página 1", 1)[0]
    assert "[[" not in seccion  # los motivos no crean aristas nuevas
    anexo = (datos / "documentos" / "111" / "r1-obs-conaf-anexo1.md").read_text(encoding="utf8")
    assert "- anexo_de documentos/111/r1-obs-conaf: es un PDF enlazado dentro del documento principal" in anexo
    proyecto = (datos / "proyectos" / "111.md").read_text(encoding="utf8")
    assert "- evaluado_por organismos/conaf: 1 documento(s) de CONAF en este expediente (OBSERVACIONES ×1); folios 2020-1-10" in proyecto
    d = cerebro.datos_grafo()
    assert d["links"] and all(a.get("motivo") for a in d["links"])


@pytest.fixture
def expediente_rondas(tmp_path, monkeypatch):
    """Expediente 222: ICSARA en rondas 1 y 2, CONAF en ambas rondas (la 2 cita a la 1), un oficio tardío, un PAC y
    un oficio de DGA cuyo número choca con una mención sin otra señal."""
    data = tmp_path / "data"
    meta, texto = data / "meta" / "222", data / "text" / "222"
    meta.mkdir(parents=True)
    texto.mkdir(parents=True)
    (meta / "meta.json").write_text(json.dumps({"id_expediente": "222", "proyecto": "Rondas"}), encoding="utf8")
    filas = [
        ("ICSARA", "1", "Servicio Evaluación Ambiental, III Región", "10", "20/09/2020", "", "r1_ICSARA", "Primer ICSARA."),
        ("OBSERVACIONES", "1", "CONAF, Región de Atacama", "37", "03/08/2020", "", "r1_OBS_conaf", "ORD. N° 37\nObservaciones de flora."),
        ("OBSERVACIONES", "1", "SAG, Región de Atacama", "44", "01/10/2020", "si", "r1_OBS_sag", "ORD. N° 44\nTardío."),
        ("OBSERVACIONES", "1", "DGA, Región de Atacama", "50", "05/08/2020", "", "r1_OBS_dga",
         "ORD. N° 50\nSegún el Ord. N° 37 se pidió antes otra cosa."),  # 37 sin fecha ni organismo: no es cita
        ("PAC", "1", "Servicio Evaluación Ambiental, III Región", "", "25/09/2020", "", "r1_PAC", "Observaciones ciudadanas."),
        ("ICSARA", "2", "Servicio Evaluación Ambiental, III Región", "11", "20/03/2021", "", "r2_ICSARA", "Segundo ICSARA."),
        ("OBSERVACIONES", "2", "Corporación Nacional Forestal, Región de Atacama", "8", "01/03/2021", "", "r2_OBS_conaf",
         "ORD. N° 8\nReiteramos lo indicado en nuestro Ord. N° 37 de fecha 01.08.2020 sobre flora.\fY en la página 2 de nuevo Ord. N° 37."),
    ]
    with open(meta / "relevantes.csv", "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=["tipo", "folio", "numero", "emisor", "fecha", "url", "clase", "ronda", "tardio", "archivos"])
        w.writeheader()
        for clase, ronda, emisor, numero, fecha, tardio, archivo, contenido in filas:
            w.writerow({"tipo": clase, "folio": f"f-{archivo}", "numero": numero, "emisor": emisor, "fecha": fecha, "url": "",
                        "clase": clase, "ronda": ronda, "tardio": tardio, "archivos": archivo})
            (texto / f"{archivo}.txt").write_text(contenido, encoding="utf8")
    monkeypatch.setattr(cerebro, "DATA", data)
    monkeypatch.setattr(cerebro, "CEREBRO", tmp_path / "cerebro")
    return tmp_path / "cerebro"


def test_relaciones_entre_documentos_de_un_mismo_proyecto(expediente_rondas):
    rel = cerebro.relaciones_entre_documentos("222")
    pares = {(a, v, d.rsplit("/", 1)[1]) for a, rs in rel.items() for v, d, _ in rs}
    assert ("r1_OBS_conaf", "consolidado_en", "r1-icsara") in pares
    assert ("r1_OBS_dga", "consolidado_en", "r1-icsara") in pares
    assert not any(a == "r1_OBS_sag" and v == "consolidado_en" for a, v, _ in pares)  # tardío: no entró al ICSARA
    assert ("r1_PAC", "consolidado_en", "r1-icsara") in pares
    assert ("r2_OBS_conaf", "consolidado_en", "r2-icsara") in pares
    assert ("r2_OBS_conaf", "sigue_a", "r1-obs-conaf") in pares  # CONAF y «Corporación Nacional Forestal» son el mismo
    assert ("r2_OBS_conaf", "cita", "r1-obs-conaf") in pares
    assert not any(v == "cita" and a == "r1_OBS_dga" for a, v, _ in pares)  # número repetido sin señal
    assert not any(v == "cita" and a == "r1_ICSARA" for a, v, _ in pares)
    motivo = next(m for v, d, m in rel["r2_OBS_conaf"] if v == "cita")
    assert "(pág. 1)" in motivo and "2 días de su publicación" in motivo and "confianza alta" in motivo
    assert "2 menciones en total" in motivo


def test_relaciones_entre_documentos_quedan_en_el_markdown_y_en_el_grafo(expediente_rondas):
    cerebro.generar(["222"])
    doc = (expediente_rondas / "documentos" / "222" / "r2-obs-conaf.md").read_text(encoding="utf8")
    assert "- cita [[documentos/222/r1-obs-conaf]]" in doc and "- sigue_a [[documentos/222/r1-obs-conaf]]" in doc
    assert "- consolidado_en documentos/222/r2-icsara: oficio con observaciones de la ronda 2" in doc
    verbos = {a["verbo"] for a in cerebro.datos_grafo()["links"]}
    assert {"cita", "consolidado_en", "sigue_a"} <= verbos


@pytest.mark.parametrize(("texto", "iso"), [("de fecha 22.08.2018", "2018-08-22"), ("del 07 de agosto de 2023", "2023-08-07"),
                                            ("del 13 de febrero 2020", "2020-02-13"), ("de 20/11/24", "2024-11-20"), ("sin fecha", "")])
def test_fecha_en(texto, iso):
    assert cerebro.fecha_en(texto) == iso


def test_esquema_declara_verbos_entre_documentos_sin_inferencia_y_corrige_los_viejos(datos, gbrain_falso, tmp_path):
    assert cerebro.main(["111", "--gbrain"]) == 0
    args = [c["args"] for c in gbrain_falso()]
    assert ["schema", "add-link-type", "cita"] in args and ["schema", "add-link-type", "anexo_de"] in args
    pack = tmp_path / "gbrain" / ".gbrain" / "schema-packs" / "seia" / "pack.json"
    d = json.loads(pack.read_text())
    for v in d["link_types"]:  # un esquema viejo: anexo_de con inferencia documento -> documento
        if v["name"] == "anexo_de":
            v["inference"] = {"page_type": "documento", "target_type": "documento"}
    pack.write_text(json.dumps(d))
    assert cerebro.main(["111", "--gbrain"]) == 0
    nuevos = [c["args"] for c in gbrain_falso()][len(args):]
    assert ["schema", "remove-link-type", "anexo_de"] in nuevos and ["schema", "add-link-type", "anexo_de"] in nuevos
    assert not any(a[:3] == ["schema", "remove-link-type", "cita"] for a in nuevos)


def test_eia_anidado_conserva_ruta_y_excluye_adenda(datos):
    base = cerebro.DATA / "eia" / "111"
    (base / "eia").mkdir()
    (base / "txt").rename(base / "eia" / "txt")
    (base / "adenda" / "txt").mkdir(parents=True)
    (base / "adenda" / "txt" / "respuesta.txt").write_text("Respuesta al ICSARA")
    cerebro.generar(["111"], con_eia=True)
    pagina, = (datos / "eia" / "111").glob("*.md")
    assert 'archivo: "data/eia/111/eia/txt/00_Cap_3_Li_769_nea_de_Base.txt"' in pagina.read_text()
