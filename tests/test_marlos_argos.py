"""Mapa e iteración de Penco: importación de la salida de la demo hack-infra-gato-andino y rutas de la API."""
import json

import pytest
from fastapi.testclient import TestClient

from marlos import app as api
from marlos import argos

GEOMETRIA = {"bounds": [0, 0, 10, 10],
             "L": {k: [] for k in argos.CLAVES_L},
             "R": {"hw": 8.1, "eia_min_d": 0.1, "d_ad_eia": 14.1, "d_ad_ad": 41.5, "ha_eia": 4.42, "ha_ad": 3.62,
                   "best": {"y": [0, 16.3, 17.38, 0], "d": 31.09}, "tramo": 247}}
SESION = {"proyecto": "Tierras Raras Penco", "pasos": [{"n": 1, "hallazgos": [{"id": "x1", "servicio": "CONAF"}]}]}
ITERACION = {"etapas": ["EIA", "RCA"], "inicio_etapa": [0, 70], "total": 80, "eventos": [{"t": 0, "etapa": 0, "texto": "Ingreso"}]}


@pytest.fixture
def repo_argos(tmp_path):
    r = tmp_path / "argos"
    (r / "demo-modulo").mkdir(parents=True)
    (r / "solucion2-grafo" / "salida").mkdir(parents=True)
    (r / "demo-interactivo").mkdir()
    (r / "demo-modulo" / "data.js").write_text("window.DATA=" + json.dumps(GEOMETRIA))
    (r / "solucion2-grafo" / "salida" / "sesion.json").write_text(json.dumps(SESION))
    (r / "demo-interactivo" / "iteracion-mock.json").write_text(json.dumps(ITERACION))
    return r


def test_importar_valida_y_deja_procedencia(repo_argos, tmp_path, monkeypatch):
    monkeypatch.setattr(argos, "CARPETA", tmp_path / "datos")
    destino = argos.importar(repo_argos, "999")
    assert argos.carpeta("999") == destino and argos.carpeta("123") is None and argos.carpeta(None) is None
    assert json.loads((destino / "geometria.json").read_text())["R"]["d_ad_eia"] == 14.1
    procedencia = (destino / "PROCEDENCIA.md").read_text()
    assert "octavioaguila/hack-infra-gato-andino" in procedencia and "31.09 m" in procedencia and "1 hallazgos" in procedencia


def test_importar_falla_si_falta_lo_que_usa_la_interfaz(repo_argos, tmp_path, monkeypatch):
    monkeypatch.setattr(argos, "CARPETA", tmp_path / "datos")
    roto = dict(GEOMETRIA, L={k: [] for k in argos.CLAVES_L if k != "axis_best"})
    (repo_argos / "demo-modulo" / "data.js").write_text("window.DATA=" + json.dumps(roto))
    with pytest.raises(argos.FormatoArgos, match="L.axis_best"):
        argos.importar(repo_argos, "999")
    (repo_argos / "demo-modulo" / "data.js").write_text("var X = 1")
    with pytest.raises(argos.FormatoArgos, match="window.DATA"):
        argos.importar(repo_argos, "999")


def test_rutas_de_argos(repo_argos, tmp_path, monkeypatch):
    monkeypatch.setattr(argos, "CARPETA", tmp_path / "datos")
    argos.importar(repo_argos, "999")
    salida = tmp_path / "salida"
    for pid, seia in (("seia-999", "999"), ("otro", None)):
        (salida / pid).mkdir(parents=True)
        (salida / pid / "proyecto.json").write_text(json.dumps({"id": pid, "seia_id": seia, "estado": "lista"}))
    monkeypatch.setattr(api, "SALIDA", salida)
    c = TestClient(api.app)
    assert c.get("/api/proyectos/seia-999").json()["argos"] is True
    assert c.get("/api/proyectos/otro").json()["argos"] is False
    assert c.get("/api/proyectos/seia-999/argos/geometria").json()["R"]["tramo"] == 247
    assert c.get("/api/proyectos/seia-999/argos/iteracion").json()["total"] == 80
    assert c.get("/api/proyectos/seia-999/argos/sesion").json()["pasos"][0]["hallazgos"][0]["servicio"] == "CONAF"
    assert c.get("/api/proyectos/otro/argos/geometria").status_code == 404
    assert c.get("/api/proyectos/seia-999/argos/..%2Fsesion").status_code == 404
    assert c.get("/api/proyectos/seia-999/argos/PROCEDENCIA").status_code == 404
