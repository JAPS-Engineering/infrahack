"""Chequeo determinista con los números del ejemplo de Penco (prompt-equipo-metodo.md, §5)."""
import pytest

from evaluador.chequear import (
    cambio_sin_evidencia,
    chequear,
    chequear_todas,
    linea_base_conservadora,
    puntaje,
)
from evaluador.esquemas import Campo, EsquemaInvalido, Fuente, Proyecto, Regla, numero
from evaluador.hidraulica import cajon

F1 = Fuente("Cap01", 12, "obras colindantes al bosque")
F2 = Fuente("Anexo_5-2", 8, "franja de seguridad de 30 metros")


def conaf01(valor: object = 30) -> Regla:
    return Regla.desde_dict({"id": "CONAF-01", "servicio": "CONAF", "tipo": "cuantitativa",
                             "atributo": "distancia obra bosque preservacion", "comparador": ">=",
                             "valor": valor, "unidad": "m"})


def x_con(*campos: Campo) -> Proyecto:
    return Proyecto(list(campos))


def test_puntaje_penco_falla():
    assert puntaje(16, 30, ">=") == pytest.approx(-14 / 30)
    assert round(puntaje(16, 30, ">="), 2) == -0.47


def test_puntaje_penco_reparado():
    assert puntaje(30.9, 30, ">=") == pytest.approx(0.03)


def test_cuantitativa_toma_la_peor_obra():
    x = x_con(Campo("distancia_obra_bosque_preservacion", "camino T3", 16, "m", F1),
              Campo("distancia_obra_bosque_preservacion", "planta", 120, "m", F1))
    r = chequear(conaf01(), x)
    assert r.estado == "falla" and r.valor == 16 and round(r.s or 0, 2) == -0.47


def test_falta_dato_sin_fuente():
    x = Proyecto.desde_lista([{"atributo": "distancia obra bosque preservacion", "valor": 50}])  # sin fuente
    assert x.campos[0].valor is None
    assert chequear(conaf01(), x).estado == "falta_dato"


def test_umbral_desde_otro_documento_es_consistencia_entre_documentos():
    """La franja de 30 m prometida en el Anexo 5-2 contra las obras del Cap. 1."""
    regla = conaf01("@franja_seguridad_bosque_m")
    x = x_con(Campo("franja_seguridad_bosque_m", "bosque", "30 metros", "m", F2),
              Campo("distancia_obra_bosque_preservacion", "camino", 16, "m", F1))
    r = chequear(regla, x)
    assert r.estado == "falla" and r.umbral == 30 and len(r.fuentes) == 2


def test_consistencia_superficie_de_corta():
    regla = Regla.desde_dict({"id": "CONAF-C1", "tipo": "consistencia", "atributo": "superficie_corta_ha",
                              "unidad": "ha"})
    x = x_con(Campo("superficie_corta_ha", "", "126,6", "ha", Fuente("Cap04", 3, "126,6 ha")),
              Campo("superficie_corta_ha", "", 103.02, "ha", Fuente("PAS148", 5, "103,02 ha")))
    r = chequear(regla, x)
    assert r.estado == "falla" and r.s == pytest.approx(-(126.6 - 103.02) / 126.6)


def test_contenido_y_criterio_y_aplicabilidad():
    kmz = Regla.desde_dict({"id": "SAG-K", "tipo": "contenido", "atributo": "kmz_area_influencia_fauna",
                            "aplica_si": "interviene_habitat_fauna"})
    assert chequear(kmz, Proyecto()).estado == "no_aplica"  # condición no demostrada: no se pregunta
    x = x_con(Campo("interviene_habitat_fauna", "", "no", "", F1))
    assert chequear(kmz, x).estado == "no_aplica"
    si = Campo("interviene_habitat_fauna", "", "sí", "", F1)
    assert chequear(kmz, x_con(si)).estado == "falla"
    x = x_con(si, Campo("kmz_area_influencia_fauna", "", True, "", F1))
    assert chequear(kmz, x).estado == "cumple"
    crit = Regla.desde_dict({"id": "SAG-J", "tipo": "criterio", "atributo": "dano", "pregunta": "¿Genera daño?"})
    assert chequear(crit, Proyecto()).estado == "requiere_juicio"


def test_determinismo():
    reglas = [conaf01(), Regla.desde_dict({"id": "A", "tipo": "contenido", "atributo": "kmz"})]
    x = x_con(Campo("distancia_obra_bosque_preservacion", "c", 16, "m", F1))
    a = [r.a_dict() for r in chequear_todas(reglas, x)]
    b = [r.a_dict() for r in chequear_todas(list(reversed(reglas)), x.copiar())]
    assert a == b


def test_esquema_rechaza_lo_invalido():
    with pytest.raises(EsquemaInvalido):
        Regla.desde_dict({"id": "X", "tipo": "opinion", "atributo": "a"})
    with pytest.raises(EsquemaInvalido):
        Regla.desde_dict({"id": "X", "tipo": "cuantitativa", "atributo": "a", "comparador": ">=", "valor": "alto"})


def test_numero():
    assert numero("30,9 m") == 30.9 and numero("1.234,5") == 1234.5 and numero(True) is None


def test_linea_base_conservadora_y_trampa():
    b, version = linea_base_conservadora({"EIA": 36.29, "Adenda": 35.03})
    assert (b, version) == (36.29, "EIA")
    assert cambio_sin_evidencia(36.29, 35.03, muestreo_nuevo=False)
    assert not cambio_sin_evidencia(36.29, 35.03, muestreo_nuevo=True)


def test_cajon_penco():
    c = cajon(6.99, 0.9, 4.0)
    assert round(c.caudal_m3s, 2) == 6.29
    assert round(c.seccion_minima_m2, 2) == 1.57
    assert c.lado_m == 1.3
    assert round(c.velocidad_ms, 2) == 3.72
