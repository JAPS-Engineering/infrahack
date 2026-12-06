"""Argos, hito 3: API y SSE con el motor falso (TestClient)."""
import json
import time

import pytest
from fastapi.testclient import TestClient

from marlos import app as api
from marlos import ingesta
from tests.test_marlos_revision import proyecto  # noqa: F401  (fixture: proyecto ingerido con perfil de SAG)


@pytest.fixture
def cliente(proyecto, monkeypatch):  # noqa: F811
    monkeypatch.setattr(api, "SALIDA", proyecto.parent)
    monkeypatch.setattr(ingesta, "SALIDA", proyecto.parent)
    info = json.loads((proyecto / "proyecto.json").read_text())
    info["estado"] = "lista"
    (proyecto / "proyecto.json").write_text(json.dumps(info))
    return TestClient(api.app)


def eventos_sse(cliente, url, headers=None):
    out = []
    with cliente.stream("GET", url, headers=headers or {}) as r:
        assert r.status_code == 200 and r.headers["content-type"].startswith("text/event-stream")
        for linea in r.iter_lines():
            if linea.startswith("data: "):
                out.append(json.loads(linea[6:]))
    return out


def test_proyectos_grafo_y_paginas(cliente):
    assert [p["id"] for p in cliente.get("/api/proyectos").json()] == ["mina-sintetica"]
    p = cliente.get("/api/proyectos/mina-sintetica").json()
    assert p["nombre"] == "Mina Sintética" and p["organismos"][0]["entidad"] == "SAG" and p["corridas"] == []
    g = cliente.get("/api/proyectos/mina-sintetica/grafo").json()
    assert {n["tipo"] for n in g["nodes"]} >= {"capitulo", "anexo"}
    pag = cliente.get("/api/proyectos/mina-sintetica/docs/00_Cap_1_Descripcion_de_Proyecto/paginas/2")
    assert pag.text == "Página dos del capítulo uno."
    assert cliente.get("/api/proyectos/mina-sintetica/docs/00_Cap_1_Descripcion_de_Proyecto/paginas/9").status_code == 404
    assert cliente.get("/api/proyectos/no-existe").status_code == 404
    assert cliente.get("/api/proyectos/mina-sintetica/docs/..%2F..%2Fproyecto/paginas/1").status_code == 404


def test_corrida_falsa_por_api_con_sse_reanudable_y_reproduccion(cliente):
    est = cliente.post("/api/proyectos/mina-sintetica/estimar", json={"motor": "falso"}).json()
    assert est["agentes"] >= 2 and est["tokens"] == 0
    assert cliente.post("/api/proyectos/mina-sintetica/estimar", json={"motor": "claude"}).status_code == 422
    cid = cliente.post("/api/proyectos/mina-sintetica/corridas", json={"motor": "falso"}).json()["corrida"]
    base = f"/api/proyectos/mina-sintetica/corridas/{cid}"
    evs = eventos_sse(cliente, f"{base}/eventos")
    assert evs[-1]["tipo"] == "corrida_estado" and evs[-1]["datos"]["estado"] == "terminada"
    tipos = [e["tipo"] for e in evs]
    assert "agente_aparece" in tipos and "hallazgo" in tipos and "icsara_actualizado" in tipos
    medio = evs[len(evs) // 2]["id"]
    resto = eventos_sse(cliente, f"{base}/eventos", headers={"Last-Event-ID": str(medio)})
    assert [e["id"] for e in resto] == [e["id"] for e in evs if e["id"] > medio]
    t0 = time.time()
    assert len(eventos_sse(cliente, f"{base}/eventos?ritmo=1000")) == len(evs) and time.time() - t0 < 5
    assert cliente.get(base).json()["estado"] == "terminada"
    assert len(cliente.get(f"{base}/hallazgos").json()) == tipos.count("hallazgo")
    assert cliente.get(f"{base}/icsara").json()[0]["numero"].endswith(".1")
    md = cliente.get(f"{base}/icsara?formato=md")
    assert md.text.startswith("# ICSARA simulado") and "attachment" in md.headers["content-disposition"]
    assert cliente.get(f"{base}/evaluacion").status_code == 404
    assert cliente.get("/api/proyectos/mina-sintetica").json()["corridas"][0]["id"] == cid


def test_crear_por_id_no_descargado_y_por_subida(cliente, proyecto, monkeypatch):  # noqa: F811
    monkeypatch.setattr(ingesta, "DATA", proyecto.parent / "sin-datos")
    assert cliente.post("/api/proyectos", json={"seia_id": "123"}).status_code == 422
    assert cliente.post("/api/proyectos", data={"nombre": "Nuevo"}).status_code == 422
    r = cliente.post("/api/proyectos", data={"nombre": "Proyecto Subido", "sector": "Energia"},
                     files=[("archivos", ("cap1.pdf", b"%PDF-1.4 sin texto", "application/pdf"))])
    pid = r.json()["proyecto"]
    assert pid.startswith("proyecto-subido-")
    evs = eventos_sse(cliente, f"/api/proyectos/{pid}/eventos")
    assert evs[-1]["tipo"] in ("ingesta_estado", "error")
    assert (proyecto.parent / pid / "subidas" / "cap1.pdf").exists()


def test_comparacion_reales_y_detalle_por_organismo(cliente, proyecto, monkeypatch, tmp_path):  # noqa: F811
    from marlos import seleccion
    info = json.loads((proyecto / "proyecto.json").read_text())
    info.update(ciego=True, seia_id="999")
    (proyecto / "proyecto.json").write_text(json.dumps(info))
    c = proyecto / "corridas" / "20990101-000000-falso"
    (c / "evaluacion").mkdir(parents=True)
    (c / "corrida.json").write_text(json.dumps({"id": c.name, "estado": "revisando"}))
    juicio = {"reales": [{"id": "R2", "cobertura": "parcial", "por": ["C1"], "nota": "cubre a medias"},
                         {"id": "R1", "cobertura": "no", "por": [], "nota": "nadie"}]}
    (c / "evaluacion" / "SEREMI_Salud.json").write_text(json.dumps({"metricas": {"n_real": 2}, "juicio": juicio}))
    obs = tmp_path / "observaciones.csv"
    filas = [("999", "1", "OAECA", "SEREMI Salud", "", "residuos", "Falta plan de residuos"),
             ("999", "1", "OAECA", "SEREMI Salud", "", "aire", "Falta modelo de aire"),
             ("999", "1", "OAECA", "SAG", "", "flora", "Falta flora"),
             ("999", "2", "OAECA", "SAG", "", "flora", "Ronda dos"),
             ("999", "1", "OAECA", "SAG", "si", "flora", "Repetida"),
             ("888", "1", "OAECA", "SAG", "", "flora", "Otro proyecto")]
    obs.write_text("id_expediente,ronda,tipo_actor,organismo_norm,repetida,componente,resumen,capitulo_icsara\n"
                   + "".join(",".join(f) + ",linea_base\n" for f in filas))
    monkeypatch.setattr(seleccion, "OBSERVACIONES", obs)
    base = f"/api/proyectos/mina-sintetica/corridas/{c.name}/evaluacion"
    assert cliente.get(f"{base}/reales").status_code == 404  # sin terminar, los oficios siguen ocultos
    (c / "corrida.json").write_text(json.dumps({"id": c.name, "estado": "terminada"}))
    assert cliente.get(f"{base}/reales").json() == {"SEREMI Salud": 2, "SAG": 1}
    d = cliente.get(f"{base}/detalle/SEREMI Salud").json()
    assert [(r["id"], r["cobertura"], r["resumen"]) for r in d["reales"]] == [
        ("R2", "parcial", "Falta modelo de aire"), ("R1", "no", "Falta plan de residuos")]
    assert cliente.get(f"{base}/detalle/DGA").status_code == 404


def test_evaluacion_prefiere_el_juez_claude(cliente, proyecto):  # noqa: F811
    cid = cliente.post("/api/proyectos/mina-sintetica/corridas", json={"motor": "falso"}).json()["corrida"]
    eventos_sse(cliente, f"/api/proyectos/mina-sintetica/corridas/{cid}/eventos")
    d = proyecto / "corridas" / cid
    (d / "evaluacion").mkdir()
    (d / "evaluacion" / "resumen.json").write_text(json.dumps({"SAG": {"precision_util": 100.0}}))
    r = cliente.get(f"/api/proyectos/mina-sintetica/corridas/{cid}/evaluacion")
    assert r.json()["SAG"]["precision_util"] == 100.0 and r.headers["x-marlos-juez"] == "inkling"
    (d / "evaluacion-claude").mkdir()
    (d / "evaluacion-claude" / "resumen.json").write_text(json.dumps({"SAG": {"precision_util": 70.9}}))
    r = cliente.get(f"/api/proyectos/mina-sintetica/corridas/{cid}/evaluacion")
    assert r.json()["SAG"]["precision_util"] == 70.9 and r.headers["x-marlos-juez"] == "claude"


def test_icsara_pendiente_y_generado_vacio(cliente):
    corrida = api.SALIDA / "mina-sintetica" / "corridas" / "muestra"
    corrida.mkdir(parents=True)
    (corrida / "corrida.json").write_text("{}")
    url = "/api/proyectos/mina-sintetica/corridas/muestra/icsara"
    assert cliente.get(url).status_code == 404
    (corrida / "icsara.jsonl").touch()
    respuesta = cliente.get(url)
    assert respuesta.status_code == 200 and respuesta.json() == []


def test_demo_limita_proyectos_y_metodos(cliente, monkeypatch):
    monkeypatch.setenv("ARGOS_DEMO_PROYECTO", "mina-sintetica")
    assert cliente.get("/api/proyectos/mina-sintetica").status_code == 200
    assert cliente.get("/api/proyectos").status_code == 404
    assert cliente.get("/api/proyectos/otro").status_code == 404
    assert cliente.post("/api/proyectos/mina-sintetica/corridas", json={}).status_code == 405
