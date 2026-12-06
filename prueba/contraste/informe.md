# Contraste: evaluador por reglas deterministas frente al revisor LLM

Rama `metodo-reglas`, 06-12-2026. Método propuesto en `prompt-equipo-metodo.md` (Design Healing, Wu, Nousias y Borrmann,
2025): el LLM propone reglas y extrae datos con cita, y el código decide. Verdad: los oficios reales de la ronda 1.
Juez: un subagente de Claude **a ciegas** (ve los métodos como A/B/C). Las métricas las calcula `contraste/resumen.py`.

## 1. Resultado principal

| Caso (N reales) | Método | Obs. | Cobertura ponderada | Precisión útil | Citas literales |
|---|---|---|---|---|---|
| Cardenilla / SAG (15) | **revisor Claude** | 135 | **0,80** | **0,98** | 73 % |
| | reglas v1 | 30 | 0,43 | 0,53 | 100 % |
| | reglas v2 | 16 | 0,27 | 0,50 | 100 % |
| | revisor inkling | 14 | 0,23 | 0,50 | 92 % |
| Alcaparrosa / SERNAGEOMIN (46) | **revisor Claude** | 39 | **0,44** | **0,87** | 67 % |
| | reglas v2 | 13 | 0,04 | 0,23 | 100 % |
| Penco / CONAF + DGA (71) | **revisor Claude** | 58 | **0,64** | **0,91** | 72 % |
| | reglas v2 + geometría | 21 | 0,06 | 0,43 | 100 % |
| | reglas v2 | 16 | 0,03 | 0,31 | 100 % |

Cobertura ponderada = (completas + 0,5 · parciales)/N. Precisión útil = (acierto + anticipa ronda 2 + válida no
levantada)/observaciones del método. En el mismo caso, dos jueces independientes dieron al revisor Claude idéntica
cobertura (9 completas y 6 parciales) y una precisión de 0,96 y 0,98: el juez es estable.

**En detección, el revisor LLM gana con claridad en los tres casos.** El evaluador por reglas generadas automáticamente
no sirve como reemplazo: cubre entre el 3 % y el 27 % de lo que observó el servicio real (43 % en la v1 de Cardenilla),
y entre la mitad y tres cuartos de lo que observa es dudoso.

## 2. Por qué pierde el método por reglas

1. **Lo que observa un servicio es específico del proyecto.** En Alcaparrosa, 34 de las 46 observaciones del
   SERNAGEOMIN son de hidrogeología de ese acuífero: pozos que faltan, una prueba DICTUC, permeabilidades de 10⁻⁷ y
   3×10³ m/d. Ninguna regla aprendida de otros 35 proyectos las anticipa. El revisor LLM las encuentra leyendo.
2. **Las omisiones falsas.** Una regla de contenido que «no encuentra» algo genera una observación de omisión. Si la
   extracción no lo vio (la tabla de ruido sobre fauna, las coordenadas de las calicatas), la observación es falsa.
   La segunda pasada dirigida (v2) recuperó solo 2 o 3 atributos por caso.
3. **Aplicabilidad.** En la v1 se preguntaba por obras que el proyecto no tiene (disuasores de vuelo, líneas de alta
   tensión). La v2 exige que el documento demuestre la condición. Bajó el ruido, pero también se perdieron aciertos:
   en Cardenilla la cobertura cayó de 0,43 a 0,27, con una precisión parecida.
4. **Reglas genéricas.** La DGA quedó con 20 reglas y CONAF con 27, fusionadas desde 518 y 195 propuestas. Varias
   piden contenidos de minería metálica (pit lake, caudal que dejará de extraerse) que no aplican a una mina de arcillas.

## 3. Dónde el método por reglas sí aporta

- **Consistencia geométrica entre documentos (Penco).** El Anexo 5-2 declara «una franja de seguridad de 30 metros»
  para cada bosque de preservación. Midiendo la cartografía del propio EIA (Anexo 1-2 frente a los 9 rodales, 36,29 ha,
  del Anexo 3B-17), 17 obras del proyecto quedan dentro de la franja (más la ruta pública R152, que el juez marcó dudosa) (caminos a 0 m, zona de extracción Victoria Norte a 0,9 m).
  Con eso cubre 2 observaciones reales de CONAF completas y 1 parcial que **ningún método de lectura detectó**. Es
  exactamente lo que planteaba el documento del equipo.
- **Trazabilidad.** El 100 % de sus citas aparece literal en el EIA, frente a 67–73 % del revisor LLM.
- **Reproducibilidad.** Con el mismo `x`, el veredicto es idéntico (la huella se repite). Con una extracción nueva,
  coincide en 36 de 39 reglas y las observaciones emitidas tienen Jaccard 0,81. La variación sale de la extracción, no
  del chequeo.
- **Reparación sobre la geometría real** (`salida/metodo/penco_reparacion/resumen.md`):
  - **O0020** (camino existente con ampliación): 15,9 m del bosque, s = −0,47.
    - Iteración 1: Morris ordena las manijas por influencia y la búsqueda prueba 60 trazados (15 válidos); elige H = 46,7 m y queda
      a 30,6 m.
    - Iteración 2: al re-chequear aparece la DGA-03, porque cruza la red hídrica real de la Adenda. Rodear la
      cabecera da 0 de 4.000 trazados válidos; se aplica el cajón del PAS 156 (3 cruces).
    - Iteración 3: todas las reglas cumplen.
  - **O0036**: queda resuelto en 2 iteraciones.
  - **7 obras**, entre ellas el camino proyectado O0042, terminan en «requiere decisión del diseñador»: sus empalmes con
    caminos existentes están dentro de la franja, así que ningún desvío mínimo cumple. La Adenda real hizo justamente eso:
    reubicó los caminos (el más cercano a O0042 quedó a 52,7 m). Aun así, dejó uno a 14,2 m que cruza la red, coherente
    con que CONAF volvió a observar en la ronda 2.
- **Adenda simulada (Penco).** Sobre la Adenda real, las fallas de CONAF bajan de 11 a 6 y las de la DGA quedan en 5:
  se cierra una y aparece otra (DGA-13 pasa a aplicar). El SEA real emitió dos rondas más. La ronda 2 simulada no se
  juzgó contra el oficio real.

## 4. Recomendación

No reemplazar el revisor LLM por reglas automáticas. Usar el método por reglas como **capa de verificación** del revisor:

1. Chequeos geométricos y de consistencia entre documentos (franjas, superficies, coordenadas, cruces con cauces),
   que el LLM no mide.
2. Filtro de citas: bajar la confianza de toda observación del revisor cuya evidencia no aparezca literal en el EIA.
3. Ciclo de reparación (grafo, Morris y búsqueda) para las reglas geométricas, con salida «requiere decisión del
   diseñador» cuando hay conflicto de topología.
4. Reglas **curadas por servicio** y validadas por un experto, solo de los tipos que rinden: entregables SIG con
   metadatos (cubrió R8–R10 en Cardenilla), consistencia y umbrales normativos. No sirve generarlas en masa.

## 5. Límites del contraste

- El juez es un modelo de la misma familia que el revisor Claude: puede haber sesgo de estilo. Hubo un solo juez por
  caso; en Cardenilla, dos jueces dieron resultados casi iguales para el revisor.
- Cardenilla fue el caso de desarrollo: las correcciones v2 se diseñaron mirando su juicio. Alcaparrosa y Penco son
  prueba limpia de la v2.
- Penco se evaluó sobre un subconjunto común del EIA (9 documentos por servicio), igual para ambos métodos. Faltaron el
  formulario del PAS 149, los KMZ en el texto y la línea de base de calidad de aguas.
- El LLM fue Claude Sonnet por `claude -p` (no había clave de inkling en la máquina). El revisor inkling solo se midió
  en Cardenilla, con salidas previas.
- Costo aproximado del método por reglas: unas 100 llamadas por servicio en Penco (EIA + Adenda) y unas 70 en
  Cardenilla, incluida la repetición.

Detalle por caso: `prueba/contraste/<caso>/evaluacion.md` (tabla R × método con justificación) y `resumen.md`.
