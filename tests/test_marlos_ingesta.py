"""Argos, hito 1: clasificación de documentos, entrelazado del EIA, selección de organismos e ingesta a ciegas."""
import csv
import json

import pytest

from marlos import documentos, entrelazar, eventos, ingesta, seleccion


@pytest.mark.parametrize(("stem", "tipo", "capitulo", "anexo", "apendice"), [
    ("Capitulo_1_Descripcio_769_n_de__00_CAP_1_Descripcio_n_de_Proyecto", "capitulo", 1, None, None),
    ("00_Cap_3_Li_769_nea_de_Base", "capitulo", 3, None, None),
    ("Anexo_3_8_Flora_y_vegetacio_76__Anexo_3_8_Flora_y_Vegetacio_n_", "anexo", 3, "3.8", None),
    ("Anexo_3_8_Flora_y_vegetacio_76__Ape_ndice_I._Listado_Taxono_mico", "apendice", 3, "3.8", "I"),
    ("Anexo_10_7_PAS_160__Anexo_10_7_PAS_160", "anexo", 10, "10.7", None),
    ("Capitulo_1_Descripcio_769_n_de__Doc_c_Cedula_ERC_Explodesa", "documento", 1, None, None),
    ("01_Medio_Fisico_3.1 Clima y Meteorologia", "seccion", 3, None, None),
    ("Anexos_Cap_4_Ev_Impactos_Apendice 4 D.1 Modelo HG Conceptual", "apendice", 4, "4.D", "4.D.1"),
    ("Anexos_Cap_4_Ev_Impactos_Anexo 4A Ev Imp Calidad del Aire", "anexo", 4, "4.A", None),
    ("Indice_Capitulo_3", "indice", 3, None, None),
])
def test_clasificar_nombres_reales_del_seia(stem, tipo, capitulo, anexo, apendice):
    d = documentos.clasificar(stem)
    assert (d.tipo, d.capitulo, d.anexo, d.apendice) == (tipo, capitulo, anexo, apendice)


def test_decodificar_acentos_del_nombre():
    assert documentos.decodificar("00_Cap_3_Li_769_nea_de_Base") == "00 Cap 3 Línea de Base"
    assert documentos.decodificar("Capitulo_1__Doc_a") == "Capitulo 1 / Doc a"


def test_limpiar_quita_encabezados_repetidos_e_indices():
    pags = [f"ANEXO 3-8 FLORA\nTexto propio {i}\nPágina {i}" for i in range(5)] + ["1.1 Objetivo ........... 3-2\nfin"]
    limpias = documentos.limpiar(pags)
    assert all("ANEXO 3-8 FLORA" not in p for p in limpias)
    assert "Texto propio 2" in limpias[2] and "........" not in limpias[5]


@pytest.fixture
def eia(tmp_path):
    """EIA sintético: capítulos 1, 3, 4, 7 y 10; Anexo 3.8 (con portada y apéndice) y Anexo 10.7 del PAS 160."""
    c = tmp_path / "txt"
    c.mkdir()
    flora = "flora y vegetación nativa. " * 40
    textos = {
        "Capitulo_1_Descripcion__00_CAP_1_Descripcion_de_Proyecto":
            "Proyecto minero.\fEl escarpe requiere el PAS 160 (Anexo 10-7).\fVer el Anexo 3-10 de arqueología y el Anexo 3 y 4.",
        "00_Cap_3_Linea_de_Base": "La flora se describe en el Anexo 3-8 Flora.\fLos impactos se evalúan en el Capítulo 4.",
        "Capitulo_4_Prediccion__00_Cap_4_Prediccion_y_Evaluacion_de_Impactos":
            "Impacto sobre la flora. " * 3 + "\f" + "pérdida de flora y vegetación " * 4,
        "Capitulo_7_Medidas__00_Cap_7_Plan_Medidas_Mitigacion": "Medidas generales sin tema.",
        "00_Cap_10_Normativa_Ambiental": "Cumplimiento normativo.",
        "Anexo_3_8_Flora__00_Portada_Anexo_3_8_Flora": "Portada",
        "Anexo_3_8_Flora__Anexo_3_8_Flora_y_Vegetacion": flora + "\fVer Apéndice I.",
        "Anexo_3_8_Flora__Apendice_I_Listado": "Listado taxonómico de flora.",
        "Anexo_10_7_PAS_160__Anexo_10_7_PAS_160": "Permiso del artículo 160 para escarpe.",
    }
    for k, v in textos.items():
        (c / f"{k}.txt").write_text(v, encoding="utf8")
    return c


def test_entrelazar_estructura_citas_pas_temas_y_faltantes(eia):
    docs, textos = documentos.analizar(eia)
    rel, faltantes = entrelazar.entrelazar(docs, textos)
    pares = {(r["de"].split("__")[-1], r["verbo"], r["a"].split("__")[-1]) for r in rel}
    assert ("00_Portada_Anexo_3_8_Flora", "parte_de", "Anexo_3_8_Flora_y_Vegetacion") in pares
    assert ("Apendice_I_Listado", "parte_de", "Anexo_3_8_Flora_y_Vegetacion") in pares
    assert ("Anexo_3_8_Flora_y_Vegetacion", "parte_de", "00_Cap_3_Linea_de_Base") in pares
    assert ("00_Cap_3_Linea_de_Base", "remite_a", "Anexo_3_8_Flora_y_Vegetacion") in pares
    assert ("00_Cap_3_Linea_de_Base", "remite_a", "00_Cap_4_Prediccion_y_Evaluacion_de_Impactos") in pares
    assert ("Anexo_3_8_Flora_y_Vegetacion", "remite_a", "Apendice_I_Listado") in pares
    assert ("00_CAP_1_Descripcion_de_Proyecto", "pas", "Anexo_10_7_PAS_160") in pares
    assert ("Anexo_3_8_Flora_y_Vegetacion", "trata_tema", "00_Cap_4_Prediccion_y_Evaluacion_de_Impactos") in pares
    assert not any(a.endswith("Plan_Medidas_Mitigacion") and v == "trata_tema" for _, v, a in pares)  # no trata flora
    assert [f.anexo for f in faltantes] == ["3.10"]  # «Anexo 3 y 4» no crea un anexo «3.Y»
    motivo = next(r["motivo"] for r in rel if r["verbo"] == "remite_a" and r["a"] == "faltante-anexo-3.10")
    assert "«…" in motivo and "(pág. 3)" in motivo
    roles = {d.capitulo: d.rol for d in docs if d.tipo == "capitulo"}
    assert roles == {1: "descripcion_proyecto", 3: "linea_base", 4: "prediccion_impactos", 7: "medidas", 10: "normativa"}


@pytest.fixture
def observaciones(tmp_path, monkeypatch):
    filas = []
    def obs(exp, org, sector, region, comp, pas=""):
        filas.append({"id_expediente": exp, "organismo_norm": org, "sector": sector, "region": region,
                      "componente": comp, "pas": pas, "tipo_actor": "OAECA"})
    for i in range(6):
        obs(f"m{i}", "SAG", "Mineria", "Región A", "flora_vegetacion", "160")
        obs(f"m{i}", "DGA", "Mineria", "Región A", "hidrogeologia")
    obs("e1", "SUBPESCA", "Energia", "Región B", "medio_marino")
    for _ in range(50):
        obs("piloto", "SUBPESCA", "Mineria", "Región A", "flora_vegetacion")  # solo en el proyecto evaluado
    ruta = tmp_path / "obs.csv"
    with open(ruta, "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(filas[0]))
        w.writeheader()
        w.writerows(filas)
    perfiles = tmp_path / "perfiles"
    perfiles.mkdir()
    for ent in ("SAG", "DGA", "SUBPESCA"):
        (perfiles / f"{ent}.json").write_text("{}")
    seleccion._filas.cache_clear()
    monkeypatch.setattr(seleccion, "OBSERVACIONES", ruta)
    monkeypatch.setattr(seleccion, "PERFILES", perfiles)
    return ruta


def test_seleccion_excluye_el_proyecto_y_explica(observaciones):
    meta = {"sector": "Mineria", "region": "Región A"}
    res = {o["entidad"]: o for o in seleccion.sugerir(meta, {"flora_vegetacion": 12.0}, {"160"}, excluir="piloto")}
    assert res["SAG"]["sugerido"] and res["SAG"]["puntaje"] > res["DGA"]["puntaje"]
    assert any("PAS 160" in m for m in res["SAG"]["motivos"])
    assert any("observó 6 de 7 proyectos" in m for m in res["SAG"]["motivos"]) is False  # el piloto no cuenta
    assert any("observó 6 de 6 proyectos de mineria" in m for m in res["SAG"]["motivos"])
    assert not res["SUBPESCA"]["sugerido"]  # sus 50 observaciones del piloto no se usan
    sin_excluir = {o["entidad"]: o for o in seleccion.sugerir(meta, {"flora_vegetacion": 12.0}, {"160"})}
    assert sin_excluir["SUBPESCA"]["puntaje"] > res["SUBPESCA"]["puntaje"]


def test_ingesta_a_ciegas_por_id(eia, observaciones, tmp_path, monkeypatch):
    data = tmp_path / "data"
    (data / "eia" / "999").mkdir(parents=True)
    eia.rename(data / "eia" / "999" / "txt")
    (data / "meta" / "999").mkdir(parents=True)
    (data / "meta" / "999" / "meta.json").write_text(json.dumps({"proyecto": "Mina Prueba", "sector": "Mineria",
                                                                  "region": "Región A"}), encoding="utf8")
    (data / "text" / "999").mkdir(parents=True)
    (data / "text" / "999" / "r1_ICSARA_real.txt").write_text("ICSARA real que no se debe ver")
    monkeypatch.setattr(ingesta, "DATA", data)
    monkeypatch.setattr(ingesta, "SALIDA", tmp_path / "salida")
    base = ingesta.crear(seia_id="999")
    assert base.name == "seia-999"
    assert not any("ICSARA" in p.name for p in (base / "eia").iterdir())
    assert json.loads((base / "ciego.json").read_text())["ocultos"][0] == "data/text/999"
    info = json.loads((base / "proyecto.json").read_text())
    assert info["ciego"] and info["estado"] == "lista" and info["nombre"] == "Mina Prueba"
    assert info["resumen"]["faltantes"] == 1 and "160" in info["resumen"]["pas_citados"]
    tipos = [e["tipo"] for e in eventos.leer(base / "eventos.jsonl")]
    assert tipos[0] == "ingesta_estado" and tipos[-1] == "ingesta_estado"
    assert tipos.count("documento_agregado") == 10 and "enlace_agregado" in tipos and "organismo_sugerido" in tipos
    primero = next(e for e in eventos.leer(base / "eventos.jsonl") if e["tipo"] == "documento_agregado")
    assert primero["datos"]["tipo"] == "capitulo"  # los capítulos entran primero (el grafo se arma desde ellos)
    indice = json.loads((base / "indice.json").read_text())
    assert indice["00_Cap_3_Linea_de_Base"]["lineas_inicio"] == [1, 1]
    assert ingesta.crear(seia_id="999") == base  # rehacer no duplica eventos
    assert sum(1 for _ in eventos.leer(base / "eventos.jsonl")) == len(tipos)


def test_registro_de_eventos_reanuda_por_id(tmp_path):
    r = eventos.Registro(tmp_path / "e.jsonl")
    r.emitir("a", tipo="capitulo")
    r.emitir("b")
    assert [e["id"] for e in eventos.leer(tmp_path / "e.jsonl", desde=1)] == [2]
    assert eventos.Registro(tmp_path / "e.jsonl").emitir("c")["id"] == 3


def test_capitulos_sin_papel_y_titulo_que_manda(tmp_path):
    from marlos import documentos
    casos = {
        "Capitulo 00. Resumen Ejecutivo Rev.0. F": "Este resumen trata los efectos del art. 11 y la predicción de impactos.",
        "Capitulo 17 Listado de profesionales Rev.0": "Profesionales a cargo de la predicción y evaluación de impactos.",
        "Capitulo 05 Rev.0": "Capítulo 5. Análisis de los efectos, características o circunstancias del artículo 11.",
        "Capitulo 04 Prediccion y Evaluacion de Impactos Rev.0": "texto",
    }
    for titulo, texto in casos.items():
        (tmp_path / f"{titulo}.txt").write_text(texto)
    roles = {d.capitulo: d.rol for d in documentos.analizar(tmp_path)[0]}
    assert roles[0] is None and roles[17] is None
    assert roles[5] == "art11" and roles[4] == "prediccion_impactos"
