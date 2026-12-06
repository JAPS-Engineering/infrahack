"""Reparación geométrica sobre un caso sintético: camino a 16 m de un bosque, con una quebrada al lado."""
import numpy as np
from shapely.geometry import LineString, Polygon, box

from evaluador.reparar import grafo
from evaluador.reparar.busqueda import buscar
from evaluador.reparar.geo import Elemento
from evaluador.reparar.modelo import Diseno
from evaluador.reparar.sensibilidad import morris

BOSQUE = box(0, 0, 100, 100)
CAMINO = Polygon([(-50, 116), (150, 116), (150, 126), (-50, 126)])  # 16 m al norte del bosque, 10 m de ancho


def diseno(drenaje=None):
    man = grafo.manijas(CAMINO, BOSQUE, paso=25)
    return Diseno(CAMINO, man, BOSQUE, None, None, drenaje), man


def test_manijas_solo_frente_al_bosque():
    _, man = diseno()
    assert man and all(m.distancia < 45 for m in man)


def test_morris_y_busqueda_encuentran_el_cambio_minimo():
    d, man = diseno()
    nombres = [f"{m.id}_{e}" for m in man for e in ("dx", "dy")]
    efectos, n = morris(lambda X: d.s_conaf(d.aplicar(X)), nombres, 30.0, trayectorias=10)
    assert n == 10 * (len(nombres) + 1)
    dy = [e for e in efectos if e.variable.endswith("dy")]
    assert all(e.mu >= 0 for e in dy[:3])  # alejarse hacia el norte mejora
    b = buscar(d.n_var, efectos, {k: i for i, k in enumerate(nombres)},
               lambda X: d.valido(X, {"CONAF-01", "FORMA-01"}), por_etapa=40)
    mejor = b.mejor()
    assert mejor is not None
    assert d.aplicar(mejor[1]).distance(BOSQUE) >= 30


def test_rechequeo_detecta_dga_y_cajon_lo_resuelve():
    quebrada = LineString([(120, 140), (120, 200)])  # nace a ~40 m del bosque y baja al norte
    d, _ = diseno(quebrada)
    x = np.zeros(d.n_var)
    x[1::2] = 20.0  # todo el tramo 20 m al norte: sale de la franja y pisa la quebrada
    res = {r.regla: r.estado for r in d.chequear(x)}
    assert res["CONAF-01"] == "cumple" and res["DGA-03"] == "falla"
    d.atraviesos.append({"tipo": "cajon"})
    assert {r.regla: r.estado for r in d.chequear(x)}["DGA-03"] == "cumple"


def test_alcance_no_atraviesa_nodos_fijos():
    obras = [Elemento("A", "c", "a", CAMINO), Elemento("C", "c", "c", box(150, 116, 200, 126), fijo=True),
             Elemento("D", "c", "d", box(200, 116, 250, 126))]
    g = grafo.construir(obras, [Elemento("B1", "bosque", "", BOSQUE, fijo=True)], [])
    alc = grafo.alcance(g, "A", l_max=3)
    assert "C" in alc and "D" not in alc and "B1" in alc
