"""Piezas deterministas del ciclo: validación de reglas sin fuga, verificación de citas, ICSARA y Adenda."""
from pathlib import Path

from evaluador.adenda import combinar
from evaluador.chequear import chequear_todas
from evaluador.esquemas import Campo, Fuente, Proyecto, Regla
from evaluador.extraer_x import Pagina, trozos, ubicar
from evaluador.icsara import seleccionar
from evaluador.reglas import validar

FILAS = [
    {"id_expediente": "111", "archivo": "a", "num_obs": "1"},
    {"id_expediente": "222", "archivo": "b", "num_obs": "4"},
    {"id_expediente": "333", "archivo": "c", "num_obs": "2"},
]


def test_validar_descarta_sin_precedentes_y_fuga():
    crudas = [
        {"tipo": "contenido", "atributo": "kmz fauna", "precedentes": ["111:a:1", "222:b:4"]},
        {"tipo": "contenido", "atributo": "kmz flora", "precedentes": ["999:z:1"]},  # no existe
        {"tipo": "contenido", "atributo": "plan cierre", "precedentes": ["111:a:1"]},  # 1 proyecto, sin norma
        {"tipo": "contenido", "atributo": "pas 160", "precedentes": ["333:c:2"], "fuente": ["DS 40 art. 160"]},
        {"tipo": "contenido", "atributo": "evaluado", "precedentes": ["555:x:1", "111:a:1", "222:b:4"]},
    ]
    reglas, motivos = validar("SAG", crudas, FILAS, excluir={"555"}, min_proyectos=2)
    assert {r.atributo for r in reglas} == {"evaluado", "kmz_fauna", "pas_160"}
    assert all("555" not in p for r in reglas for p in r.precedentes)
    assert motivos["sin precedentes reales"] == 1
    assert [r.id for r in reglas] == ["SAG-01", "SAG-02", "SAG-03"]


def test_cita_debe_ser_literal_y_corrige_pagina():
    pags = [Pagina("Cap01", 1, "Introducción general del proyecto."),
            Pagina("Cap01", 2, "La planta se ubica a 16 metros del bosque nativo de preservación.")]
    f = ubicar("se ubica a 16 metros del bosque nativo", pags, "Cap01", 1)
    assert f is not None and f.pagina == 2
    assert ubicar("se ubica a 60 metros del bosque nativo", pags, "Cap01", 2) is None
    assert len(trozos(pags)) == 1 and "[[doc=Cap01 pag=2]]" in trozos(pags)[0]


def test_icsara_deduplica_por_atributo_y_ordena_por_gravedad():
    reglas = [Regla(id="A", servicio="S", tipo="contenido", atributo="kmz", gravedad="baja"),
              Regla(id="B", servicio="S", tipo="contenido", atributo="kmz", gravedad="alta"),
              Regla(id="C", servicio="S", tipo="cuantitativa", atributo="d", comparador=">=", valor=30.0),
              Regla(id="D", servicio="S", tipo="criterio", atributo="dano")]
    x = Proyecto([Campo("d", "", 40, "m", Fuente("c", 1, "a cuarenta metros de distancia"))])
    sel = seleccionar(reglas, chequear_todas(reglas, x))
    assert [r.regla for r in sel] == ["B"]
    assert {r.regla for r in seleccionar(reglas, chequear_todas(reglas, x), con_juicio=True)} == {"B", "D"}


def test_adenda_no_acepta_achicar_linea_base_sin_muestreo():
    bosque = Regla(id="CONAF-LB", servicio="CONAF", tipo="cuantitativa", atributo="superficie_bosque_nativo_ha",
                   comparador="<=", valor=1000.0, linea_base=True)
    camino = Regla(id="CONAF-01", servicio="CONAF", tipo="cuantitativa", atributo="distancia", comparador=">=",
                   valor=30.0)
    f = Fuente("x", 1, "cita suficientemente larga")
    eia = Proyecto([Campo("superficie_bosque_nativo_ha", "", 36.29, "ha", f),
                    Campo("distancia", "camino", 16, "m", f)])
    ad = Proyecto([Campo("superficie_bosque_nativo_ha", "", 35.03, "ha", f, "adenda"),
                   Campo("distancia", "camino", 30.9, "m", f, "adenda")])
    x2, marcas = combinar(eia, ad, [bosque, camino])
    assert [m.regla for m in marcas] == ["CONAF-LB-LB"]
    assert [c.valor for c in x2.con_valor("superficie_bosque_nativo_ha")] == [36.29]
    assert [c.valor for c in x2.con_valor("distancia")] == [30.9]
    ad.agregar(Campo("muestreo_nuevo_superficie_bosque_nativo_ha", "", True, "", f, "adenda"))
    x3, marcas3 = combinar(eia, ad, [bosque, camino])
    assert not marcas3 and 35.03 in [c.valor for c in x3.con_valor("superficie_bosque_nativo_ha")]


def test_sin_fuga_en_reglas_generadas():
    """Ningún precedente de reglas/<caso>/ viene del expediente evaluado en ese caso."""
    import json

    casos = {"cardenilla": "2149563100", "alcaparrosa": "2132353190", "penco": "2161730166"}
    for caso, id_exp in casos.items():
        for p in Path("reglas", caso).glob("*.json"):
            d = json.loads(p.read_text(encoding="utf8"))
            assert id_exp in d["excluidos"], p
            assert not any(pr.startswith(id_exp + ":") for r in d["reglas"] for pr in r["precedentes"]), p
