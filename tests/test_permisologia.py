"""Pruebas locales de las funciones puras de permisología y verificación (sin red ni LLM).
Ejecutar: python3 -m pytest -q tests/   (o python3 tests/test_permisologia.py)"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from infrahack import pas  # noqa: E402
from infrahack import verificar_obs as v  # noqa: E402
from infrahack.tablas import pas_lista  # noqa: E402


def test_pas_lista():
    assert pas_lista("156/157") == [156, 157]
    assert pas_lista("155,156,157") == [155, 156, 157]
    assert pas_lista("PAS 160") == [160]
    assert pas_lista("DS 40 art. 1360") == []
    assert pas_lista("2016") == []
    assert pas_lista("") == []


def test_norm():
    assert v.norm("Índice  de—Infiltración (L/m²)") == "indicedeinfiltracionlm2"


def test_fragmentos_comillas():
    ev = "cap01.txt: 'el Proyecto alcanzará una tasa de 4.300 tpd' y «no incorpora nuevas obras o instalaciones»"
    frs = v.fragmentos(ev)
    assert any("4.300 tpd" in f for f in frs) and any("nuevas obras" in f for f in frs)


def test_cita_literal_con_elipsis_y_saltos():
    texto = "El flujo evaluado y aprobado considera 50 viajes/día.\nEn la situación actual\npara 300 tpd se realizan en forma diaria."
    normados = {"a.txt": v.norm(texto)}
    assert v.cita_literal("el flujo evaluado y aprobado ... en la situación actual para 300 tpd", normados)
    assert not v.cita_literal("una frase que el EIA nunca dice sobre los caserones", normados)


def test_omision_dudosa_listado_en_indice():
    textos = {"cap09.txt": "Anexo 9-C:               Permiso Ambiental Sectorial del Artículo N°139.\nTexto del capítulo."}
    normados = {k: v.norm(t) for k, t in textos.items()}
    lineas = v.norm("Anexo 9-C:               Permiso Ambiental Sectorial del Artículo N°139.")
    obs = {"tipo": "omision", "observacion": "Se solicita adjuntar el material.",
           "evidencia": "los Anexos 9-C a 9-F no forman parte del material presentado"}
    m = v.verificar(obs, normados, {}, lineas)
    assert m["omision_dudosa"], m


def test_seccion_pas_rca():
    rca = ("... texto previo con artículo 132 suelto ...\n" * 50 +
           "9°. Que resultan aplicables al Proyecto los siguientes permisos ambientales sectoriales, asociados a\n"
           "9.1.1. Permiso ... del artículo 136 del Reglamento del SEIA.\n" +
           "detalle\n" * 100 + "\n10°. Que el proyecto ...\n" + "otro tema\n" * 100)
    s = pas.seccion_pas(rca)
    assert "resultan aplicables" in s and "artículo 136" in s and "10°. Que" not in s


def test_seccion_pas_salta_indice():
    ice = ("ÍNDICE\n  11.1.      Permisos ambientales sectoriales mixtos ............................ 243\n" +
           "relleno\n" * 200 + "11.1. Permisos ambientales sectoriales mixtos\n11.1.1 PAS del artículo 137 ...\n" + "detalle\n" * 50)
    s = pas.seccion_pas(ice)
    assert "artículo 137" in s and "243" not in s.split("\n")[1]


def test_parsear_articulo():
    t = ("Artículo 136.- Permiso para establecer un botadero de estériles o acumulación de mineral. "
         "El permiso para establecer un botadero será el establecido en el inciso 1° del artículo 339 del D.S. 132. "
         "El requisito para su otorgamiento consiste en velar por la estabilidad física y química del botadero. "
         "Los contenidos técnicos y formales necesarios para acreditar el cumplimiento de dicho requisito son los siguientes: "
         "a) Planos. b) Análisis de estabilidad.")
    p = pas.parsear_articulo(136, t)
    assert p["tipo"] == "mixto" and "339" in p["norma_origen"] and "estabilidad" in p["requisitos_otorgamiento"]
    assert p["contenidos_tecnicos_formales"].startswith("a) Planos")


if __name__ == "__main__":
    fallas = 0
    for nombre, f in sorted(globals().items()):
        if nombre.startswith("test_"):
            try:
                f()
                print("ok  ", nombre)
            except AssertionError as e:
                fallas += 1
                print("FALLA", nombre, e)
    sys.exit(1 if fallas else 0)


def test_citas_incompletas_no_cuentan_como_evidencia():
    from infrahack.comparar import evaluar
    from marlos.observaciones import Paginas

    cita = "abcdefghijklmnopqrstuvwxy"
    assert Paginas({"capitulo": cita[:15]}).ubicar(cita) is None
    assert not v.cita_literal(cita, {"capitulo": cita[:15]})
    fila = {"componente": "agua", "cita": ""}
    referencia = dict(fila, cita="El balance de agua requiere aclaraciones")
    tax = dict(componente=[], capitulo_icsara=[], tipo_solicitud=[])
    assert evaluar("oficio", [fila], [referencia], "", tax)["cubre_ref"] == "0/1"
