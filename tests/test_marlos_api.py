"""Marlos, hito 3: API y SSE con el motor falso (TestClient)."""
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
