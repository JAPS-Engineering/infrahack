"""Marlos, hito 2: grupos por organismo, verificación de citas, ICSARA consolidado y corrida con el motor falso."""
import json
from collections import Counter

import pytest

from marlos import corrida, documentos, eventos, grupos, icsara, observaciones, seleccion


def test_grupos_por_competencia():
    indice = {
        "cap1": {"rol": "descripcion_proyecto", "tipo": "capitulo"},
        "lb_flora": {"rol": "linea_base", "tipo": "anexo"},
        "lb_agua": {"rol": "linea_base", "tipo": "anexo"},
        "cap4": {"rol": "prediccion_impactos", "tipo": "capitulo"},
        "pas160": {"rol": "normativa", "tipo": "anexo", "titulo": "Anexo 10 7 PAS 160"},
        "pas157": {"rol": "normativa", "tipo": "anexo", "titulo": "Anexo 10 6 PAS 157"},
        "portada": {"rol": "linea_base", "tipo": "anexo", "portada": True},
        "falta": {"rol": "linea_base", "tipo": "anexo", "faltante": True},
    }
    relleno = "texto del proyecto " * 40
    textos = {"cap1": relleno, "lb_flora": relleno + "flora vegetación " * 30, "lb_agua": relleno + "acuífero pozo " * 30,
              "cap4": relleno, "pas160": relleno, "pas157": relleno, "portada": "flora " * 200, "falta": ""}
    g = grupos.armar(indice, textos, Counter({"flora_vegetacion": 50, "fauna": 30}), {"160"})
    assert g == {"descripcion": ["cap1"], "linea_base": ["lb_flora"], "impactos": ["cap4"], "normativa_pas": ["pas160"]}
    partido = grupos.armar(indice, textos, Counter({"flora_vegetacion": 50}), set(), limite=1000)
    assert "descripcion" in partido and all(len(v) == 1 for v in partido.values())


def test_verificar_cita_corrige_documento_y_pagina():
    pags = observaciones.Paginas({"a": "intro\fEl caudal de diseño es de 3,5 m3/s según el estudio hidrológico.",
                                  "b": "otra cosa"})
    h = observaciones.normalizar({"observacion": "Se solicita...", "gravedad": "ALTA", "tipo": "raro",
                                  "citas": [{"doc": "b", "pag": 9, "texto": "caudal de diseño es de 3,5 m3/s según el estudio"},
                                            {"doc": "a", "pag": 1, "texto": "una cita que no existe en ningún documento"}]},
                                 "DGA", "DGA·impactos", "impactos", "inkling")
    h = observaciones.verificar(h, pags)
    assert h["gravedad"] == "alta" and h["tipo"] == "insuficiencia"
    assert (h["citas"][0]["doc"], h["citas"][0]["pagina"], h["citas"][0]["verificada"]) == ("a", 2, True)
    assert h["citas"][1]["verificada"] is False and h["confianza"] == "media"
    inventada = {"observacion": "x", "citas": [{"texto": "inventada por el modelo para probar"}]}
    sin = observaciones.verificar(observaciones.normalizar(inventada, "DGA", "a", "g", "m"), pags)
    assert sin["confianza"] == "baja"


def test_evidencia_en_texto_libre_se_convierte_en_citas():
    h = observaciones.normalizar({"observacion": "x", "evidencia": "«el caudal de diseño es de 3,5 m3/s» Cap_4.txt (p. 12)"},
                                 "DGA", "a", "g", "codex")
    assert h["citas"] == [{"doc": "Cap_4", "pagina": 12, "texto": "el caudal de diseño es de 3,5 m3/s"}]


def _h(i, ent, cap, texto, grav="media", cita=None):
    return {"id": f"h{i}", "entidad": ent, "capitulo_icsara": cap, "componente": "hidrogeologia", "gravedad": grav,
            "confianza": "media", "observacion": texto,
            "citas": [{"doc": "d", "pagina": 3, "texto": "t", "verificada": True}] if cita else []}


def test_icsara_funde_entre_organismos_y_ordena_por_capitulo():
    hs = [
        _h(1, "DGA", "linea_base", "Se solicita al titular presentar el modelo hidrogeológico conceptual del acuífero y sus pozos"),
        _h(2, "SEREMI MMA", "linea_base", "Se solicita al titular presentar el modelo hidrogeológico conceptual del acuífero", "alta"),
        _h(3, "SAG", "descripcion_proyecto", "Se solicita al titular detallar la superficie de escarpe de suelo"),
        _h(4, "DGA", "linea_base", "Se solicita al titular presentar el modelo hidrogeológico conceptual del acuífero y sus pozos"),
        _h(5, "SAG", "medidas", "Se solicita al titular justificar la reforestación compensatoria"),
    ]
    obs = icsara.consolidar(hs)
    assert [o["capitulo_icsara"] for o in obs] == ["descripcion_proyecto", "linea_base", "medidas"]
    hidro = obs[1]
    assert hidro["organismos"] == ["DGA", "SEREMI MMA"] and hidro["gravedad"] == "alta"
    assert sorted(hidro["origen"]) == ["h1", "h2", "h4"]
    assert [o["numero"] for o in obs] == ["1.1", "3.1", "8.1"]
    md = icsara.markdown(obs, {"nombre": "Mina"})
    assert "## 3. Línea de base" in md and "(DGA, SEREMI MMA; gravedad alta)" in md
    assert set(icsara.oficios(hs)) == {"DGA", "SEREMI MMA", "SAG"} and len(icsara.oficios(hs)["DGA"]) == 1


@pytest.fixture
def proyecto(tmp_path, monkeypatch):
    """Proyecto ya ingerido (no ciego) con un EIA sintético y un perfil mínimo de SAG."""
    base = tmp_path / "salida" / "mina-sintetica"
    eia = base / "eia"
    eia.mkdir(parents=True)
    flora = "flora y vegetación nativa con Porlieria chilensis en el área de influencia del proyecto. " * 30
    (eia / "00_Cap_1_Descripcion_de_Proyecto.txt").write_text(
        "El proyecto contempla el cierre de botaderos y la construcción de canales de contorno.\fPágina dos del capítulo uno.")
    (eia / "00_Cap_3_Linea_de_Base.txt").write_text("La flora se describe en el Anexo 3-8 de este estudio de impacto. " * 5)
    (eia / "Anexo_3_8_Flora__Anexo_3_8_Flora_y_Vegetacion.txt").write_text(flora + "\f" + flora)
    (eia / "00_Cap_4_Prediccion_y_Evaluacion_de_Impactos.txt").write_text("El impacto sobre la flora es significativo. " * 20)
    docs, _ = documentos.analizar(eia)
    (base / "indice.json").write_text(json.dumps({d.doc: d.a_dict() for d in docs}))
    (base / "proyecto.json").write_text(json.dumps({"id": "mina-sintetica", "nombre": "Mina Sintética", "ciego": False,
                                                    "sector": "Mineria", "region": "R", "resumen": {"pas_citados": []}}))
    (base / "organismos.json").write_text(json.dumps([{"entidad": "SAG", "sugerido": True, "puntaje": 1, "motivos": []}]))
    perfiles = tmp_path / "perfiles"
    perfiles.mkdir()
    (perfiles / "SAG.json").write_text(json.dumps({
        "entidad": "SAG", "estadisticas": {"componentes": [["flora_vegetacion", 10]], "normas": []},
        "checklist": [{"titulo": "Flora en categoría", "pregunta": "¿Se censan las especies en categoría?",
                       "que_revisar": "censo completo", "senales_de_alerta": "sin censo", "componente": "flora_vegetacion"}]}))
    obs = tmp_path / "obs.csv"
    obs.write_text("id_expediente,organismo_norm,sector,region,componente,pas,tipo_actor\n"
                   + "".join(f"m{i},SAG,Mineria,R,flora_vegetacion,,OAECA\n" for i in range(5)))
    seleccion._filas.cache_clear()
    monkeypatch.setattr(seleccion, "OBSERVACIONES", obs)
    monkeypatch.setattr(seleccion, "PERFILES", perfiles)
    monkeypatch.setattr(corrida, "SALIDA", tmp_path / "salida")
    monkeypatch.setenv("MARLOS_FALSO_RITMO", "0")
    return base


def test_corrida_con_motor_falso_emite_y_genera_icsara(proyecto):
    carpeta = corrida.ejecutar(proyecto.name, "falso")
    info = json.loads((carpeta / "corrida.json").read_text())
    assert info["estado"] == "terminada" and info["agentes"] >= 2 and info["organismos"] == ["SAG"]
    tipos = [e["tipo"] for e in eventos.leer(carpeta / "eventos.jsonl")]
    assert tipos[0] == "corrida_estado" and tipos[-1] == "corrida_estado"
    assert tipos.count("agente_aparece") == tipos.count("agente_termina") == info["agentes"]
    assert "agente_lee" in tipos and "icsara_actualizado" in tipos and "oficio_listo" in tipos
    hallazgos = [json.loads(linea) for linea in (carpeta / "hallazgos.jsonl").read_text().splitlines()]
    assert hallazgos and all(c["verificada"] for h in hallazgos for c in h["citas"])  # el falso cita frases reales
    assert info["hallazgos"] == len(hallazgos) == tipos.count("hallazgo")
    assert (carpeta / "icsara.md").read_text().startswith("# ICSARA simulado: Mina Sintética")
    assert (carpeta / "organismos" / "SAG" / "oficio.jsonl").exists()


def test_metricas_de_evaluacion():
    from marlos.evaluar import metricas
    juicio = {"reales": [{"cobertura": "completa"}, {"cobertura": "parcial"}, {"cobertura": "no"}, {"cobertura": "parcial"}],
              "simuladas": [{"clase": "acierto_r1"}, {"clase": "dudosa"}, {"clase": "valida_no_levantada"}, {"clase": "anticipa_posterior"},
                            {"clase": "fuera_de_competencia"}]}
    m = metricas(juicio, 4, 5)
    assert (m["completas"], m["parciales"], m["no"]) == (1, 2, 1)
    assert m["cobertura_ponderada"] == 50.0 and m["precision_util"] == 60.0


def test_faltantes_incluye_anexos_citados_y_capitulos_ausentes():
    from marlos.motores.base import faltantes
    indice = {"c1": {"tipo": "capitulo", "capitulo": 1}, "c3": {"tipo": "capitulo", "capitulo": 3},
              "f": {"tipo": "anexo", "faltante": True, "titulo": "Anexo 3.2 (no está en el material)"}}
    assert faltantes(indice) == ["Anexo 3.2 (no está en el material)", "Capítulo 2 (no está en el material)"]
