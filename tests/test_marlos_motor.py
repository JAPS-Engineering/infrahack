"""Marlos: ficha de competencias, filtro de observaciones fuera de competencia y motor inkling (sin llamar al modelo)."""
import json
import threading
from collections import Counter

from marlos import competencias, grupos
from marlos.motores import inkling
from marlos.motores.base import Tarea


def _stats(**componentes_y_pas):
    return {"componentes": Counter(componentes_y_pas.get("componentes", {})), "pas": Counter(componentes_y_pas.get("pas", {})),
            "proyectos": set()}


POR_ENT = {
    "DGA": _stats(componentes={"hidrogeologia": 60, "aguas_superficiales": 30, "residuos_sustancias": 2}, pas={"157": 20, "155": 10}),
    "SAG": _stats(componentes={"fauna": 50, "flora_vegetacion": 20, "suelo": 15}, pas={"146": 10, "160": 9}),
    "SEREMI Salud": _stats(componentes={"residuos_sustancias": 60, "calidad_aire": 20}, pas={"140": 30, "142": 20}),
    "CMN": _stats(componentes={"arqueologia_patrimonio": 70, "paleontologia": 20, "fauna": 1}, pas={"132": 40, "120": 1}),
    "SEREMI MMA": _stats(componentes={"calidad_aire": 30, "fauna": 20}),
}


def test_ficha_fija_para_los_cuatro_y_derivada_para_el_resto():
    dga = competencias.ficha("DGA", POR_ENT)
    assert dga["nombre"] == "Dirección General de Aguas (DGA)" and "PAS 155, 156, 157, 158" in dga["competencias"]
    assert dga["componentes"] == ["hidrogeologia", "aguas_superficiales"] and "157" in dga["pas"] and dga["lb"]
    cmn = competencias.ficha("CMN", POR_ENT)
    assert cmn["nombre"].startswith("Consejo de Monumentos Nacionales")
    assert cmn["componentes"] == ["arqueologia_patrimonio", "paleontologia"] and cmn["pas"] == ["132"]  # el 120 es marginal
    assert "arqueología" in cmn["competencias"] and "fauna (SAG/SEREMI MMA)" in cmn["no"]
    assert "residuos y sustancias peligrosas (SEREMI Salud)" in cmn["no"] and cmn["lb"] is None
    desconocido = competencias.ficha("Otro Servicio", POR_ENT)
    assert desconocido["componentes"] == [] and desconocido["nombre"] == "Otro Servicio"


def _obs(texto, **kw):
    return {"observacion": texto, "componente": kw.get("componente", "general"), "capitulo_icsara": kw.get("cap", "otro"),
            "tipo": kw.get("tipo", "insuficiencia"), "pas": kw.get("pas", ""), "competencia": kw.get("competencia", "propia")}


def test_descartar_fuera_de_competencia_y_formal_con_motivo():
    dga = competencias.ficha("DGA", POR_ENT)
    aire = competencias.descartar(_obs("Se solicita al titular respaldar la modelación CALPUFF de MP10 y las emisiones "
                                       "atmosféricas de la fase de cierre."), dga)
    assert aire and aire.startswith("fuera de competencia") and "calidad del aire" in aire
    derrame = _obs("Se solicita al titular describir la contención de derrames de combustibles para evitar su escurrimiento "
                   "hacia la quebrada.")
    assert competencias.descartar(derrame, dga) is None  # residuo ajeno, pero con efecto directo en un cauce
    formal = competencias.descartar(_obs("Se solicita al titular corregir la numeración de las medidas entre el "
                                         "capítulo 7 y el capítulo 9 del plan de seguimiento de aguas."), dga)
    assert formal and formal.startswith("formal")
    pas_ajeno = competencias.descartar(_obs("Se solicita al titular presentar el Plan de Cierre de Faena Minera (PAS 137) "
                                            "con el cierre de canales.", cap="pas", tipo="pas"), dga)
    assert pas_ajeno and "PAS 137" in pas_ajeno
    assert competencias.descartar(_obs("Se solicita al titular complementar los contenidos del PAS 157 para las obras.",
                                       cap="pas", tipo="pas"), dga) is None
    marcada = competencias.descartar(_obs("Se solicita al titular aclarar el monitoreo de pozos.", competencia="ajena: salud"),
                                     dga)
    assert marcada and "ajena" in marcada
    inversion = competencias.descartar(_obs("Se solicita al titular aclarar la inversión de US$3.000.000 del proyecto."), dga)
    assert inversion and "administrativos" in inversion
    # lo genérico sin tema ajeno se deja pasar (no se quiere bajar la cobertura)
    assert competencias.descartar(_obs("Se solicita al titular aclarar cómo el proyecto modifica la RCA vigente."), dga) is None
    # SAG: el ruido sobre la fauna es suyo; el ruido a secas no
    sag = competencias.ficha("SAG", POR_ENT)
    assert competencias.descartar(_obs("Se solicita al titular evaluar el efecto del ruido sobre la fauna."), sag) is None
    assert competencias.descartar(_obs("Se solicita al titular medir el ruido en receptores humanos."), sag)
    # SEREMI MMA tiene competencia amplia: solo se le quita lo formal
    mma = competencias.ficha("SEREMI MMA", POR_ENT)
    assert competencias.descartar(_obs("Se solicita al titular detallar las emisiones de MP10."), mma) is None


def test_grupos_toman_anexos_por_tema_principal_y_capitulo_de_linea_base():
    indice = {
        "cap3": {"rol": "linea_base", "tipo": "capitulo"},
        "flora": {"rol": "linea_base", "tipo": "anexo", "titulo": "Anexo 3 8 Flora y vegetación"},
        "hidro": {"rol": "linea_base", "tipo": "anexo", "titulo": "Anexo 3 4 Hidrogeología"},
    }
    relleno = "texto del estudio " * 100
    textos = {"cap3": relleno,
              # flora domina; «cierre» (tipo de proyecto) no cuenta como geología y la geología sola es secundaria
              "flora": relleno + "flora vegetación " * 40 + "cierre " * 40 + "geológica " * 8,
              "hidro": relleno + "nivel del agua en el sector " * 10}
    sernageomin = Counter({"geologia_geomorfologia": 50, "hidrogeologia": 40})
    assert grupos.armar(indice, textos, sernageomin, set()) == {"linea_base": ["cap3"]}
    dga = competencias.FICHAS["DGA"]["lb"]  # el anexo de hidrogeología entra por su título aunque el texto no lo diga
    assert grupos.armar(indice, textos, Counter({"aguas_superficiales": 5}), set(), lb=dga) == {"linea_base": ["cap3", "hidro"]}


def test_inkling_pasa_la_ficha_y_filtra_lo_ajeno(tmp_path, monkeypatch):
    eia = tmp_path / "eia"
    eia.mkdir()
    (eia / "cap4.txt").write_text("El canal interceptor 2 conduce las aguas de la quebrada 1.\fLas emisiones de MP10 son bajas.")
    ficha = competencias.ficha("DGA", POR_ENT)
    tarea = Tarea(agente="DGA·impactos", entidad="DGA", grupo="impactos", docs=["cap4"], contexto="Mina X", carpeta=tmp_path / "a",
                  eia=eia, perfil={"checklist": [{"titulo": "Cauces", "pregunta": "¿?", "que_revisar": "x", "senales_de_alerta": "y"}]},
                  ficha=ficha)
    prompts = []

    def pedir(prompt, max_tokens):
        prompts.append(prompt)
        if len(prompts) == 1:
            return {"hallazgos": [{"item": 1, "dice": "canal", "cita": "El canal interceptor 2 conduce las aguas", "doc": "cap4",
                                   "pag": 1}]}
        return {"observaciones": [
            {"observacion": "Se solicita al titular presentar el diseño del canal interceptor 2 frente a la crecida de la "
                            "quebrada 1.", "componente": "aguas_superficiales", "competencia": "propia", "citas": []},
            {"observacion": "Se solicita al titular respaldar las emisiones de MP10 de la fase de cierre.",
             "componente": "calidad_aire", "competencia": "ajena", "citas": []},
        ]}

    monkeypatch.setattr(inkling, "pedir", pedir)
    uso = inkling.Inkling().revisar(tarea, lambda *a, **k: {}, threading.Event())
    assert uso == {"llamadas": 2, "descartadas": 1}
    assert "Competencia de DGA: hidrología" in prompts[0] and "No es de DGA: fauna y flora" in prompts[0]
    assert "Dirección General de Aguas (DGA)" in prompts[1] and "No observas: fauna y flora" in prompts[1]
    enviadas = [json.loads(linea) for linea in tarea.salida.read_text().splitlines()]
    assert [o["componente"] for o in enviadas] == ["aguas_superficiales"]
    fuera = [json.loads(linea) for linea in tarea.descartes.read_text().splitlines()]
    assert len(fuera) == 1 and fuera[0]["motivo_descarte"].startswith("fuera de competencia")
