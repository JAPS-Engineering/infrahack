# Evaluación v2: simulación del pronunciamiento de SERNAGEOMIN, ronda 1 — EIA «Continuidad Operacional Mina Alcaparrosa»

Verdad de referencia: ORD. N°3500 (22-06-2017), en 46 filas (R1..R46). En la ronda 2 (ORD. N°6753) hay una sola observación, que reitera las referencias bibliográficas e informes citados (= R33).

Simulado evaluado: `oficio_simulado_v2.jsonl` (C1..C52) y bruto `sim/G1..G7` (145 observaciones: las 105 de G1-G6, sin cambios desde v1, más 40 de G7).

Criterio (el mismo que en v1): **completa** = mismo problema y misma solicitud; **parcial** = mismo componente y problema relacionado, con otro foco o menos precisión; **no** = sin coincidencia. Las coincidencias débiles se marcaron como parciales o como no. Donde v1 fijó un criterio para un caso límite (R16 completa sin plano de unidades; R29 parcial si no se ve la contradicción entre 3.8 y 3.9; R42 parcial si solo se pregunta por el PAS), se mantuvo.

## 1. Métricas principales

| Métrica | Consolidado v2 (C1..C52) | Bruto v2 (145 obs.) |
|---|---|---|
| R completas | 25 | 25 |
| R parciales | 16 | 16 |
| R no detectadas | 5 | 5 |
| **Cobertura ponderada de R1** (C + 0,5·P)/46 | **71,7 %** | **71,7 %** |
| Cobertura ponderada sin R17-R30 (solo para comparar con v1) | 75,0 % (18 C, 12 P, 2 no; n=32) | 75,0 % |

| Consolidado | n | % |
|---|---|---|
| acierto_r1 | 25 | 48,1 % |
| anticipa_r2 | 0 | 0,0 % |
| valida_no_levantada | 25 | 48,1 % |
| fuera_de_competencia | 2 | 3,8 % |
| dudosa | 0 | 0,0 % |
| **Total** | **52** | 100 % |

- **Precisión útil** = (acierto_r1 + anticipa_r2 + valida_no_levantada)/52 = (25 + 0 + 25)/52 = **96,2 %**.
- De los 25 aciertos, 19 cubren al menos una R de forma completa; los otros 6 (C4, C11, C15, C25, C36, C41) solo coinciden parcialmente.
- En esta evaluación se verificó la evidencia en `eia/` de 25 observaciones del consolidado, 16 de ellas valida_no_levantada (C2, C7, C22, C24, C29, C30, C34, C35, C38, C39, C40, C43, C47, C49, C50, C52). Las demás valida_no_levantada repiten evidencia ya verificada en v1.
- anticipa_r2 = 0 por definición: lo único que pide la ronda 2 es R33, que ya estaba en R1. Pero **ahora sí se pide** (C51 y G7-40), y en v1 no.
- Ninguna observación es dudosa en su conjunto, pero hay un defecto dentro de una observación válida: C29 g) afirma que los Anexos 9-C a 9-F «no forman parte del material presentado», aunque el Cap. 9 los lista (es un artefacto de la carpeta).
- **Volumen:** 52 observaciones con unas 213 subletras y 85.568 caracteres, frente a 46 filas y unos 26.000 caracteres del oficio real (con membretes). En v1 eran 39 observaciones y 42.266 caracteres. Hay 19 de 52 observaciones de hidrogeología (36,5 %), frente a 7 de 39 en v1 y 34 de 46 (74 %) en el real.

## 2. Versión 1 contra versión 2

| Métrica | v1 | v2 | Cambio |
|---|---|---|---|
| Observaciones consolidadas | 39 | 52 | +13 |
| Observaciones en bruto | 105 | 145 | +40 (G7) |
| R completas / parciales / no (consolidado) | 13 / 17 / 16 | 25 / 16 / 5 | +12 / -1 / -11 |
| **Cobertura ponderada, consolidado** | 46,7 % | **71,7 %** | +25,0 pp |
| Cobertura ponderada, bruto | 47,8 % | 71,7 % | +23,9 pp |
| Cobertura ponderada sin R17-R30 | 62,5 % | 75,0 % | +12,5 pp |
| **Precisión útil** | 94,9 % | **96,2 %** | +1,3 pp |
| acierto_r1 / valida / fuera / dudosa | 17 / 20 / 1 / 1 | 25 / 25 / 2 / 0 | |
| Pide los informes citados (R33 = ronda 2) | no | sí (C51) | |

**Por tema (cobertura ponderada del consolidado; bruto entre paréntesis):**

| Tema | n | v1 | v2 | Cambio |
|---|---|---|---|---|
| T1 Hidrogeología: pozos, unidades y parámetros (3.8.4) | 11 | 50,0 % (50,0 %) | 68,2 % (68,2 %) | +18,2 pp |
| T2 Hidrogeología: balance hídrico y flujos (3.8.5) | 5 | 50,0 % (60,0 %) | 70,0 % (70,0 %) | +20,0 pp |
| T3 Hidroquímica: línea de base de calidad de agua subterránea (3.9) | 14 | 10,7 % (10,7 %) | 64,3 % (64,3 %) | +53,6 pp |
| T4 Síntesis, antecedentes, referencias y arrastre a impactos | 4 | 37,5 % (37,5 %) | 62,5 % (62,5 %) | +25,0 pp |
| T5 Peligro y riesgo sísmico | 3 | 66,7 % (66,7 %) | 66,7 % (66,7 %) | +0,0 pp |
| T6 Remociones en masa, flujos de detritos y aluviones | 3 | 100,0 % (100,0 %) | 100,0 % (100,0 %) | +0,0 pp |
| T7 Contingencias ante riesgos naturales | 1 | 100,0 % (100,0 %) | 100,0 % (100,0 %) | +0,0 pp |
| T8 PAS 136 (Botadero N°1 y estéril interior mina) | 3 | 83,3 % (83,3 %) | 83,3 % (83,3 %) | +0,0 pp |
| T9 PAS 137 (estabilidad en el cierre) | 2 | 100,0 % (100,0 %) | 100,0 % (100,0 %) | +0,0 pp |
| **Total** | 46 | 46,7 % (47,8 %) | 71,7 % (71,7 %) | +25,0 pp |

**Qué cambió y por qué:**
1. **Todo el aumento viene de la hidrogeología e hidroquímica (T1-T4)**; los temas T5-T9 quedan exactamente igual que en v1. Las 12 R que pasan a completa (R2, R5, R10, R12, R17, R19, R20, R21, R25, R26, R30, R33) salen de G7: el consolidado las toma casi literalmente de G7-3, G7-4, G7-6, G7-18, G7-21 a G7-23, G7-27, G7-30, G7-32 y G7-40.
2. **Material completo.** Con la sección 3.9 y el Anexo 3.9-A, T3 pasa de 10,7 % a 64,3 %. Además se corrigieron tres premisas falsas de v1: C14 de v1 («no entrega resultados químicos ni isotópicos») pasa a C17; C32 de v1 («el Anexo 4-D no se acompaña») pasa a C41; y C36 de v1 («el Anexo 7-A solo tiene un plan de residuos peligrosos»), antes dudosa, pasa a C47, válida. Por eso desaparece la clase dudosa.
3. **Revisor línea por línea (G7).** Pide lo mismo que el hidrogeólogo real: método y almacenamiento de las pruebas de bombeo, origen del 3x10^3 m/d, recarga de 0,05 L/s, balance iónico con HCO3 inferido, Cu en mg/L frente a µg/L, hitos frente a tendencias, agua excedente y línea meteórica. También T1 y T2 suben (de 50 % a 68,2 % y 70 %), sin depender de la sección 3.9.
4. **Regla de referencias.** C51 pide los informes citados (R33), que es justamente lo que SERNAGEOMIN reiteró en la ronda 2.
5. **Precisión estable y alta** (de 94,9 % a 96,2 %): de las 7 observaciones nuevas (C18, C19, C20, C39, C45, C51 y C52), 6 son aciertos o válidas verificadas; la excepción es C45 (medida MC2, de la DGA), fuera de competencia. Las reescritas del modelo (C38 y C40) también se verificaron en el Anexo 4-D.
6. **Lo que no cambió:** R3, R6 y R22-R24 siguen sin detectarse, y R36, R37 y R42 siguen parciales. La versión 2 no corrigió la secuencia peligro, zonificación, vulnerabilidad y riesgo sísmico, ni la exigencia de presentar el PAS del relleno interior mina.

## 3. Tabla R × (consolidado, bruto)

| R | N° oficio | Resumen | Consolidado | Bruto | v1 cons. | Justificación |
|---|---|---|---|---|---|---|
| R1 | 1a | Aclarar ubicación de pozos 1,2,3,4,5,6,7,9,10,11 y 13 | P C12 | P G7-3 | — | C12 d) pide el catastro completo de los 33 pozos del área (coordenadas, profundidad, habilitación) y nota que la línea de base solo tabula los pozos 8, 12 y 14, pero no advierte el salto de numeración (pozos 1-7, 9-11 y 13) ni pide ubicarlos. |
| R2 | 1b | Enviar toda la información hidrogeológica de pozos en área de influencia directa e indirecta | **C** C12 | **C** G7-3, G2-11 | P | C12 d) pide para todos los pozos del área coordenadas, profundidad, habilitación, derechos, estado, niveles, pruebas de bombeo y análisis químicos: es la misma solicitud de enviar toda la información hidrogeológica disponible. |
| R3 | 2 | Aclarar si depósitos no consolidados de la quebrada son acuífero secundario y su relación | —  | —  | — | Nadie plantea si los depósitos no consolidados de la quebrada forman un acuífero secundario ni su relación con el acuífero del río Copiapó y el de roca. |
| R4 | 3 | Aclarar escurrimiento de agua subterránea a través de la roca, dirección, gradiente y características | **C** C14, C13, C15 | **C** G7-5, G7-9, G2-7, G2-8 | **C** | C14 pide cargas hidráulicas, piezometría y conectividad en la roca; C13 sus parámetros hidráulicos; C15 cuestiona la misma frase «importancia menor». |
| R5 | 4 | Describir con mayor profundidad las pruebas de bombeo realizadas y recopiladas | **C** C13, C12 | **C** G7-4, G7-3 | P | C13 a) pide los informes de las pruebas de bombeo y su interpretación (método, espesor, almacenamiento) y C12 d) cuáles son los 4 pozos con pruebas. Solo falta mencionar los pozos de observación. |
| R6 | 5 | Indicar posición específica del sector de la prueba de bombeo DICTUC 2010 | —  | —  | — | Nadie pide ubicar la prueba DICTUC (2010) de la Tabla 3.8-3. C51 lista DICTUC (2010) entre los informes a adjuntar «en lo pertinente», sin vincularlo a la prueba de bombeo: demasiado débil. |
| R7 | 6 | Entregar más información sobre estructuras que transportan agua, en figura con orientación, manteo, abertura y relleno | P C13, C14, C8 | P G7-7, G7-5, G2-7, G2-2 | P | Pide justificar K y geometría de las fallas (espesor 3-5 m, «respaldar con mapeo»), secciones y familias de discontinuidades, pero no una figura de las estructuras conductoras con orientación, manteo, abertura y relleno. |
| R8 | 7a | Entregar argumentos técnicos o bibliográficos para permeabilidades 10-7 y 3x10^3 m/d | **C** C13 | **C** G7-6, G7-7, G2-7 | **C** | C13 b) cuestiona el 3x10^3 m/d frente a los 10^-7 m/d de la roca sana y pide indicar si es medición o supuesto, con método y cálculo. |
| R9 | 7b | Aclarar en plano y perfiles los sectores acotados de circulación de aguas en zonas de falla | P C14, C13 | P G7-5, G7-7, G2-7 | P | Pide secciones hidrogeológicas con fallas y galerías y respaldar la geometría de las fallas, pero no ubicar en plano y perfiles los «sectores acotados» de circulación. |
| R10 | 7c | Entregar antecedentes técnicos de sondajes y métodos de permeabilidad en fracturas | **C** C13, C14 | **C** G7-6, G7-8 | P | C13 b) pide para el 3x10^3 m/d de los aforos de enero de 2017 en sondajes de la GE 200 «el método, los sondajes, la fecha y el cálculo» y el informe; C14 b) el catastro de sondajes. |
| R11 | 8a | Entregar antecedentes técnicos que asocian agua de niveles superiores con agua de sondajes | P C14 | P G7-8, G2-9 | P | C14 b) pide el catastro de sondajes porque sin él «no es posible verificar el mecanismo de conexión», pero lee los sondajes como conductos hacia el acuífero; no pide justificar que el agua de los niveles superiores provenga del agua de perforación. |
| R12 | 8b | Entregar antecedentes técnicos y referencia Xterrae (2016) del valor de recarga 0,05 l/s | **C** C16 | **C** G7-18, G2-9 | — | C16 c) pide justificar la recarga «despreciable» de 0,05 L/s y objeta la estación usada. El informe Xterrae (2016) sí está en el EIA (Apéndice 4D.1), por lo que su envío no era necesario. |
| R13 | 9 | Aclarar dirección y sentido del flujo regional profundo en perfil y planta | P C16, C12 | P G7-17, G7-2 | P | C16 b) objeta que el aporte profundo «≤1,8 L/s» no se justifica (Xterrae lo asume) y C12 b) pide isopiezas con dirección de flujo del aluvial; nadie pide la dirección y el sentido del flujo regional profundo en perfil y planta. |
| R14 | 10a | Entregar argumentos técnicos para los caudales de recarga y descarga del balance hídrico | **C** C16 | **C** G7-17, G2-9 | **C** | C16 b) señala que los términos ≥7,9 y ≤1,8 L/s se obtienen por diferencia sin justificación y pide una estimación independiente de cada aporte. |
| R15 | 10b | Considerar agua de recarga por sondajes en el balance hídrico | P C16 | P G7-17, G2-9 | P | C16 a) pide un balance único que incluya el uso interno (~5 L/s) y el drenaje total, pero no plantea incluir como recarga el agua aportada por los sondajes. |
| R16 | 11 | Caracterización hidrogeológica incompleta: plano unidades hidrogeológicas e isopiezas | **C** C12, C14 | **C** G7-2, G7-9, G2-7 | **C** | C12 b) pide mapa de isopiezas con gradiente y dirección de flujo (Xterrae: «no se construyó una piezometría») y C14 a) piezometría en roca. No pide el plano de unidades hidrogeológicas. |
| R17 | II-1 | Entregar antecedentes de falta de medición carbonatos y balance iónico de muestras con bicarbonato/carbonato | **C** C18 | **C** G7-22, G7-23 | — | C18 a) y c): el HCO3 de WB1/WB2 se infirió forzando error 0 %; pide el error de balance de todas las muestras y medir la alcalinidad. Mismo problema y misma solicitud. |
| R18 | II-2 | Agregar nomenclatura de cota a todas las muestras N | P C18, C17 | P G7-24, G7-21 | — | C18 e) objeta que las cotas de la Tabla 3.9-2 son aproximadas o inconsistentes y pide cotas topografiadas; C17 e) una tabla con la cota por muestra. El foco es la exactitud, no la nomenclatura homogénea que pide R18. |
| R19 | II-3 | Incluir análisis isotópicos realizados en algunas muestras | **C** C17 | **C** G7-21 | P | C17 e) pide una tabla isotópica completa por muestra porque los isótopos no están tabulados en el Anexo 3.9-A; equivale a incluir los isotópicos en el resumen de análisis. |
| R20 | II-4 | Aclarar inconsistencia escala vertical Cu (0-2 vs 10-100 mg/l) | **C** C19 | **C** G7-27 | — | C19 d) detecta que el texto informa Cu «entre 10 y 100 mg/l» cuando los datos son µg/L y pide corregir: es la misma inconsistencia, encontrada por los números y no por la escala de la figura. |
| R21 | II-5 | Aclarar correlación entre parámetros químicos y hitos del proyecto | **C** C20 | **C** G7-30 | — | C20 a) contrapone «no se presenta una relación directa» con los hitos frente al aumento de SO4, CE y TDS en WB1 desde 2005-2006 y el salto de 2015, y pide fundamentarlo. |
| R22 | II-6a | Aclarar argumentos técnicos de distintas escalas en diagramas Stiff | —  | —  | — | Escalas de los diagramas de Stiff: las figuras son imágenes que no se ven en el texto extraído; nadie las menciona. |
| R23 | II-6b | Incluir diagramas Stiff normalizados con misma escala horizontal | —  | —  | — | Stiff normalizados en un plano: depende de las figuras, no tratado. |
| R24 | II-7a | Incluir límites del diagrama Piper para clasificar aguas | —  | —  | — | Límites del diagrama de Piper: depende de las figuras, no tratado. |
| R25 | II-7b | Entregar antecedentes y valores de la muestra Agua excedente | **C** C42 | **C** G7-32 | — | C42 b): la «muestra de agua excedente» se usa en una figura y en 3.9.5.6 pero no figura en tablas ni anexo (sin fecha, laboratorio ni concentraciones). Cita la Fig. 3.9-24 y no la de Piper, pero es la misma muestra y la misma solicitud. |
| R26 | II-8a | Incluir cotas de muestras y antecedentes de desviación de la LAMM | **C** C17 | **C** G7-20, G7-19 | — | C17 c) pide incluir la línea meteórica local y explicar la desviación de A4/A5 (exceso de deuterio) y C17 e) la cota por muestra. |
| R27 | II-8b | Confeccionar gráfico que relacione cotas de muestras con δ18O | P C17 | P G7-19 | — | C17 e) pide tabular δ18O y cota por muestra (los datos del gráfico), pero no el gráfico cota frente a δ18O. |
| R28 | II-9 | Incluir columna de total de mediciones y % que superan NCh 409 | P C20 | P G7-31 | — | C20 b) objeta la Tabla 3.9-6 (Mn, coliformes «Sí» sin número de casos) y pide punto, fecha y valor de cada excedencia; no pide la columna de total de mediciones y % de superación. |
| R29 | II-10 | Aclarar inconsistencia origen agua niveles superiores y acuífero aluvial | P C17 | P G7-19 | P | C17 a) objeta que la Síntesis atribuya al aluvial el agua de los niveles superiores y pide reconciliar la interpretación, pero no señala la contradicción con la sección 3.8.5, que la atribuye a sondajes. |
| R30 | II-11 | Entregar mayores antecedentes de características físico químicas y uso del Agua de Excedente | **C** C42 | **C** G7-32 | P | C42 b) pide la calidad del agua excedente, la caracterización de la piscina y el balance de uso por destino (humectación, polvo, proceso). |
| R31 | II-12a | Integrar información hidrogeología acuífero río Copiapó y roca fracturada con hidrogeoquímica en síntesis | P C17, C14 | P G7-19, G7-5 | P | Pide una interpretación única química-isotópica que sustente la conexión con el acuífero y secciones integradas, pero no una síntesis integrada de 3.8 y 3.9. |
| R32 | II-12b | Entregar antecedentes hidrogeológicos de pozos WB1, WB2 y pozo 14 | P C19, C12 | P G7-25, G7-3 | P | C19 a) pide aclarar a qué pozo corresponde la serie WB2 (pozos 12 y 14) y C12 e) la habilitación de los pozos 8, 12 y 14; falta pedir profundidad, estratigrafía y habilitación de WB1. |
| R33 | II-12c | Enviar informes citados y completar referencias bibliográficas | **C** C51 | **C** G7-40 | — | C51 pide adjuntar los informes citados (Ingeroc, Karzulovic y Busch, Arcadis, Montgomery, AguaEx, DICTUC, etc.). Es también lo único que SERNAGEOMIN reiteró en la ronda 2. |
| R34 | II-13 | Actualizar Evaluación de Impactos y planes de medidas tras observaciones | P C41, C32 | P G7-37, G5-5, G5-8 | P | Pide reformular IHGOP1 y recalificar IHGCI1 con los nuevos antecedentes, pero no la cláusula general de actualizar impactos y medidas. |
| R35 | III-1a | Análisis de Peligro Sísmico de la Línea de Base | **C** C9 | **C** G2-1, G1-15, G5-2 | **C** | C9 pide incorporar el peligro sísmico y la actividad de la Falla Paipote a la línea de base de peligros geológicos. |
| R36 | III-1b | Zonificación unidades respuesta sísmica con Ao y PGA y parámetros de diseño | P C9, C25 | P G2-1, G3-1 | P | Pide PGA, sismo máximo creíble, fuentes y su relación con los parámetros de diseño; falta la zonificación por respuesta sísmica (Ao). |
| R37 | III-1c | Análisis de vulnerabilidad y estudio de Riesgo Sísmico | P C36 | P G5-2, G6-1 | P | C36 cruza los peligros con obras y poblaciones; no pide un análisis de vulnerabilidad ni un estudio de riesgo sísmico. La palabra «vulnerabilidad» de G5-2 sigue sin pasar al consolidado. |
| R38 | III-2 | Incluir evaluación geotécnica de deslizamientos o evaluación de peligro | **C** C10 | **C** G2-4 | **C** | C10 c) pide respaldar la calificación «muy baja» de deslizamientos con estereogramas y análisis cinemático. |
| R39 | III-3a | Entregar detalle del análisis metodológico de flujos de detritos | **C** C10, C11 | **C** G2-4, G3-8 | **C** | C10 b) y d) piden modelar los flujos de detritos y rehacer la Figura 3.5-6, que no define grados de peligro. Las anomalías concretas del mapa no se ven en el texto. |
| R40 | III-3b | Analizar peligro de remoción de material acopiado por erosión/aluviones | **C** C27, C10 | **C** G3-7, G3-8, G4-7 | **C** | C27 b) y e): socavación del pie del botadero en el cauce, impacto de flujos y largo de derrame aguas abajo. |
| R41 | III-4 | Actualizar planes de contingencia para peor escenario aluvial y remociones en masa | **C** C46 | **C** G2-6, G1-16, G3-18, G5-13, G6-9 | **C** | C46 incorpora al plan de contingencias el sismo, las remociones y los aluviones, con umbrales y evacuación. |
| R42 | PAS136-1 | Presentar PAS para deposición de estéril interior mina | P C37 | P G4-10 | P | C37 f) recupera la pregunta «indicar expresamente si requiere PAS 136» para el relleno interior mina, pero deja abierta la alternativa del proyecto de explotación; el oficio real exige presentar el PAS. |
| R43 | PAS136-2 | Adjuntar cronograma de fases de crecimiento faltantes del Botadero Nº1 | **C** C48, C4 | **C** G3-9, G1-5 | **C** | C48 pide el cronograma de llenado del Botadero N°1 «que el Anexo 9-A omite por tratarse de un depósito existente», y C4 el balance anual 2018-2022. |
| R44 | PAS136-3 | Señalar tipos de pruebas, muestreos o antecedentes que avalen no implementación de obras de manejo de aguas | **C** C26, C27 | **C** G3-6, G3-7, G4-6, G1-8 | **C** | Caracterización geoquímica (ABA/NAG, cinéticos) y cuestionamiento de que se descarten obras de manejo de aguas y de que «no se producirán infiltraciones». |
| R45 | PAS137-1 | Señalar cómo se asegurará la estabilidad del depósito al usar estéril para cierre | **C** C33 | **C** G3-15 | **C** | C33 pide verificar que retirar estéril del botadero para el cierre no desestabilice sus taludes. |
| R46 | PAS137-2 | Señalar cómo asegurará la estabilidad física y química de la deposición de estéril interior mina | **C** C31, C37, C26 | **C** G4-10, G1-8, G3-13, G4-2 | **C** | Estabilidad física del relleno y los caserones (C31 b, C37 f) y estabilidad química del estéril de relleno (C26 a, b). |

Leyenda: **C** = completa, P = parcial, — = no.

### Comentarios sobre la división en filas
- Las 46 filas siguen fielmente la numeración del oficio; no hay filas mal unidas ni partidas.
- R34 (II-13) y R41 (III-4) son cláusulas de arrastre y engordan un poco el denominador.
- R12 (8b) pide el informe Xterrae (2016), que ya estaba en el EIA como Apéndice 4D.1 (Xterrae, febrero de 2016); esa mitad de la solicitud era innecesaria.
- R29 junta dos pedidos: aclarar la contradicción 3.8/3.9 y justificar el origen aluvial. El simulado cubre el segundo y no el primero.
- R22-R24 y parte de R20 y R39 dependen del contenido gráfico de figuras que en eia/ son imágenes sin texto.

## 4. Clasificación del consolidado

| C | Clase | R que cubre | Verificada en eia/ | Nota |
|---|---|---|---|---|
| C1 | valida_no_levantada | — | en v1 | Tabla aprobado/ejecutado/modificado; la Res. 2791/2014 (2,1 Mt, 4.000 tpd, hasta sept. 2016) no menciona el botadero. Evidencia ya verificada en v1. |
| C2 | valida_no_levantada | — | sí | Se verificó la Tabla 1.7-2: 1.394 Mt/año a 4.300 tpd y estéril «180» Mton, frente a 10 Mt de reservas. |
| C3 | valida_no_levantada | — | en v1 | Nuevas galerías (cap04 4.4.1.4, Fig. 4.4-36) frente a «sin nuevas obras». Igual que C3 de v1. |
| C4 | acierto_r1 | R43 (parcial) | en v1 | Balance de estéril y capacidad del botadero; se acerca a R43 con otro foco. La letra e) (balance de vacíos) es aporte propio. |
| C5 | fuera_de_competencia | — | — | Su núcleo sigue siendo la condición base del transporte desde Mina Santos (viajes/día), materia de vialidad, aire y el SEA. Se agregaron el polvorín y el cierre conjunto, pero el tema central no cambió. |
| C6 | valida_no_levantada | — | en v1 | Área de influencia de vibraciones = la de ruido (cap02 2.3.1.4) y PAS 137 letra c) circunscrita. Verificado en v1. |
| C7 | valida_no_levantada | — | sí | Cuatro definiciones del área de influencia hidrogeológica. Se verificaron WB1 a «4,5 km» (3.9.1), «aprox. 5 km» (3.9.5.5) y coordenadas 372.953/6.967.004 (≈6 km de la mina). |
| C8 | valida_no_levantada | — | en v1 | Geotecnia de la mina subterránea (RMR, secciones). Cita Karzulovic (1994) e Ingeroc (2015), que se superponen con R33, pero el núcleo es geotécnico. |
| C9 | acierto_r1 | R35, R36 (parcial) | — | Peligro sísmico en la línea de base, casi literal a III-1a. |
| C10 | acierto_r1 | R38, R39, R40 (refuerzo) | — | Deslizamientos, flujos de detritos y Figura 3.5-6, como en III-2 y III-3a. |
| C11 | acierto_r1 | R39 (parcial) | en v1 | Discute la misma frase de flujos de 2015 que motiva R39, con foco hidrológico (crecidas, 139 frente a 114,7 mm). |
| C12 | acierto_r1 | R2, R16, R1 (parcial), R13 (parcial) | sí | Se verificaron el Pozo 8 (117 m de profundidad y nivel de 122,1 m), «No se construyó una piezometría» y los 33 pozos de Xterrae. |
| C13 | acierto_r1 | R5, R8, R10, R7 (parcial), R9 (parcial) | sí | Se verificó el «3x103 m/d» de 3.8.4.2 y la Tabla 3.8-3 (Montgomery 2002, Pozo 8). |
| C14 | acierto_r1 | R4, R16, R11 (parcial), R9 (parcial), R7 (parcial), R31 (parcial) | sí | Se verificó «esta unidad se encuentra poco estudiada» (3.8.4.2). |
| C15 | acierto_r1 | R4 (refuerzo, parcial) | sí | Riesgo de irrupción de agua; su vínculo con R es la contradicción de «importancia menor» (verificada en 3.8.4.1). Acierto débil. |
| C16 | acierto_r1 | R12, R14, R13 (parcial), R15 (parcial) | — | Balance hídrico, mejor que en v1: recupera la recarga de 0,05 L/s que v1 había perdido. |
| C17 | acierto_r1 | R19, R26, R27 (parcial), R29 (parcial), R31 (parcial) | sí | Se verificaron «no se puede definir claramente el origen de las aguas» (3.9.5.6) y la LML del Apéndice 4D.1. Corrige la premisa falsa de C14 de v1. |
| C18 | acierto_r1 | R17, R18 (parcial) | sí | Se verificó el HCO3 «infirió ... se asumió como 0 %» (3.9.4). El recálculo del balance iónico (-8,6 a -10,7 %) no se verificó. |
| C19 | acierto_r1 | R20, R32 (parcial) | sí | Se verificaron «Cu ... entre 10 y 100 mg/l» (3.9.5) y Fe de 2.244 mg/L. Gran parte del contenido (duplicados, Fe, N-NO3) es válida y no fue levantada. |
| C20 | acierto_r1 | R21, R28 (parcial) | sí | Se verificaron la Tabla 3.9-6 (Mn 0,1 «No») frente a la 3.9-7 (Mn «Si (38 mediciones)»). |
| C21 | valida_no_levantada | — | en v1 | Cartografía y nomenclatura (Kbs, Kn; «clases 2» frente a >8-10 ff/m). Formal. Es C15 de v1. |
| C22 | valida_no_levantada | — | sí | Se verificaron «D.S 72» (cap07 l.320) y «contará con resolución» (cap09 l.2403). |
| C23 | valida_no_levantada | — | en v1 | Antecedentes y geometría del Botadero N°1 (3,6/3,7 ha; 36°/38°). Es C17 de v1. |
| C24 | valida_no_levantada | — | sí | Se verificó «C=40 Kpa ... utilizado por otras empresas ... hasta 16 m» (pas136 l.1456). |
| C25 | acierto_r1 | R36 (parcial) | — | Sismo de diseño del botadero sin fuente; se relaciona con los parámetros de diseño de III-1b. |
| C26 | acierto_r1 | R44, R46 | — | Geoquímica del estéril del botadero y del relleno. |
| C27 | acierto_r1 | R40, R44 | — | Crecidas y flujos en la quebrada del botadero, sin obras de manejo de aguas. |
| C28 | valida_no_levantada | — | en v1 | PAS 136 para el acopio de mineral. Débil: es un acopio existente y la parte de CCMC es de otra faena (igual que C22 de v1). |
| C29 | valida_no_levantada | — | sí | Se verificaron «969%» (pas136 l.1201), «Falta Figura» y la oración trunca. **Ojo:** la letra g) afirma que los Anexos 9-C a 9-F «no forman parte del material presentado», pero el Cap. 9 los lista como anexos del EIA: es un artefacto de la carpeta, que repite el error de v1 de convertir un faltante del material en una omisión del titular. |
| C30 | valida_no_levantada | — | sí | Se verificaron en la RE 394/2014 «4 años (año 2017)» y 215.555 UF. |
| C31 | acierto_r1 | R46 | — | Estabilidad de caserones con y sin relleno en el cierre. |
| C32 | valida_no_levantada | — | en v1 | Hidrogeología post-cierre y recalificación de IHGCI1 (certidumbre 0,5). Igual que C26 de v1; roza R34 y R46, pero el núcleo no está en R. |
| C33 | acierto_r1 | R45 | — | Retiro de estéril del botadero para el cierre. |
| C34 | valida_no_levantada | — | sí | Se verificaron «inspecciones visuales» (cap01 l.3059) frente a «se controlará topográficamente» (RE 394/2014). |
| C35 | valida_no_levantada | — | sí | Se verificaron 0,35 ha (RE 394/2014) frente a 4,9 ha (pas137 Tabla 2-1). |
| C36 | acierto_r1 | R37 (parcial) | — | Riesgos geológicos en el art. 11 y el Cap. 4, con exposición de obras y población. |
| C37 | acierto_r1 | R46, R42 (parcial) | en v1 | Geomecánica y subsidencia; la letra f) recupera la pregunta de G4-10 sobre el PAS 136 del relleno interior mina. |
| C38 | valida_no_levantada | — | sí | Se verificaron la calibración «manual e iterativa (prueba y error)», el régimen permanente, «se asumen las mismas propiedades en todos los perfiles» y un índice sin sección de sensibilidad pese al título. |
| C39 | valida_no_levantada | — | sí | Se verificaron la Tabla 4-6 (1,47 y 4,41; 3,99 y 12,10, rotulada «(m/d)»), el texto «3,56 L/s» frente a 4,41 de la Tabla 4-3 y 2,09/2,26/2,94 L/s. El factor 1/0,34 no reproduce 3,99 ni 12,10. |
| C40 | valida_no_levantada | — | sí | Se verificaron «se evaluará la aplicación del sellado» (cap04 l.3589), «actividad en desarrollo» (l.3715) y K = 10^-7 «a modo de simular ... sellados» (4-D l.833). |
| C41 | acierto_r1 | R34 (parcial) | — | Reformular IHGOP1. Solo coincide con la cláusula de arrastre II-13: acierto débil. Corrige la premisa falsa de v1 («el Anexo 4-D no se acompaña»). |
| C42 | acierto_r1 | R25, R30 | sí | Se verificó que no hay «excedente» en el Anexo 3.9-A. Agua excedente y estabilidad química de las labores. |
| C43 | valida_no_levantada | — | sí | Se verificaron «López Jimeno (1959)», la «banda de 1 Hz ... 0,4 mm/s», DIN 4150-2, la proyección «como si estuviera en la superficie» y los «900 m» de cap04. |
| C44 | valida_no_levantada | — | en v1 | No hay medidas de estabilidad ni de control de tronaduras (Cap. 6). Es C34 de v1. |
| C45 | fuera_de_competencia | — | — | Medida MC2 de compensación de aguas: base de cálculo, fuente y punto de compensación con la DGA. Es materia de la DGA y el SEA, aunque las letras c) y d) tocan la operación minera. G6-8 ya se había descartado en v1. |
| C46 | acierto_r1 | R41 | — | Contingencias ante riesgos geológicos e hidrogeológicos. |
| C47 | valida_no_levantada | — | sí | Se verificaron PSApa002 «Revisión: 2, 24/09/2010», las referencias a la «Planta Concentradora», PSAfm032 y el código cruzado PRYMApa002. Corrige la premisa falsa de C36 de v1 (antes dudosa). La letra d) (aviso a autoridades) es más del SEA y la SMA. |
| C48 | acierto_r1 | R43 | — | Seguimiento de estabilidad física; incluye el cronograma de llenado del botadero. |
| C49 | valida_no_levantada | — | sí | Se verificaron «No Aplica» y «hasta el año 2022» (cap08 Tabla 8.2-4). Se superpone en parte con la DGA. |
| C50 | valida_no_levantada | — | sí | Se verificaron el punto base «Candelaria» y la frecuencia «Anual» (cap08 Tabla 8.3-3). |
| C51 | acierto_r1 | R33 | — | Informes citados: es R33 y es lo que SERNAGEOMIN reiteró en la ronda 2. Se clasifica como acierto_r1 y no como anticipa_r2 porque ya estaba en R1. |
| C52 | valida_no_levantada | — | sí | Se verificaron IHGCI2 (cap04 l.5344, cap06 l.405), IVIOP1 (cap08), «ago-18» (Anexo 3.9-A) y el encabezado «3.18 – Línea de Base Medio Humano» en cap04. Competencia mixta: las letras c) a f) (3.8, 3.9 y 4-D) son de SERNAGEOMIN; las a) y b) (códigos y exigibilidad), más del SEA. |

## 5. Cobertura por tema

| Tema | R | n | Consolidado (C/P/no) | Cobertura cons. | Cobertura bruto |
|---|---|---|---|---|---|
| T1 Hidrogeología: pozos, unidades y parámetros (3.8.4) | R1–R10, R16 | 11 | 6/3/2 | 68,2 % | 68,2 % |
| T2 Hidrogeología: balance hídrico y flujos (3.8.5) | R11, R12, R13, R14, R15 | 5 | 2/3/0 | 70,0 % | 70,0 % |
| T3 Hidroquímica: línea de base de calidad de agua subterránea (3.9) | R17–R30 | 14 | 7/4/3 | 64,3 % | 64,3 % |
| T4 Síntesis, antecedentes, referencias y arrastre a impactos | R31, R32, R33, R34 | 4 | 1/3/0 | 62,5 % | 62,5 % |
| T5 Peligro y riesgo sísmico | R35, R36, R37 | 3 | 1/2/0 | 66,7 % | 66,7 % |
| T6 Remociones en masa, flujos de detritos y aluviones | R38, R39, R40 | 3 | 3/0/0 | 100,0 % | 100,0 % |
| T7 Contingencias ante riesgos naturales | R41 | 1 | 1/0/0 | 100,0 % | 100,0 % |
| T8 PAS 136 (Botadero N°1 y estéril interior mina) | R42, R43, R44 | 3 | 2/1/0 | 83,3 % | 83,3 % |
| T9 PAS 137 (estabilidad en el cierre) | R45, R46 | 2 | 2/0/0 | 100,0 % | 100,0 % |

Temas que el oficio real no tocó y que el simulado sí cubrió con evidencia verificada: el modelo numérico (calibración con 2 de 11 secciones, factor de corrección no reproducible, sellado no comprometido; C38-C40), la integridad de la serie WB1/WB2 (C19), vibraciones (C43, C50), seguimiento (C48, C49), cierre integral y garantía (C30, C34, C35), estabilidad del Botadero N°1 en operación (C23, C24), área de influencia (C6, C7), alcance de la modificación (C1-C3) y geomecánica de la mina (C8, C37).

## 6. Conclusiones

### Qué detecta bien
- **Hidrogeología e hidroquímica de la línea de base (T1-T3).** En sus 30 filas pasa de 4 completas y 11 parciales (v1) a 15 completas y 10 parciales. Con el material completo y G7, el simulado encuentra por sí mismo varios de los hallazgos más finos del revisor real: el HCO3 inferido con error 0 % (R17), el Cu en mg/L cuando son µg/L (R20, por los números y no por la figura), la contradicción entre «sin relación directa» y las tendencias de WB1 (R21), la muestra «agua excedente» sin datos (R25 y R30), la desviación respecto de la línea meteórica (R26), la recarga de 0,05 L/s (R12) y el 3x10^3 m/d de los sondajes de la GE 200 (R8 y R10).
- **Núcleo geológico y minero (R35-R46):** se mantiene igual que en v1, con 9 completas y 3 parciales.
- **Referencias (R33):** ahora se piden. Es lo único que SERNAGEOMIN reiteró en la ronda 2.
- **Precisión de 96,2 %:** las 25 válidas no levantadas son verificables. Destacan las del modelo numérico (C38-C40), donde el simulado va más allá del oficio real: este no comentó el Anexo 4-D, cuyo factor de corrección no es reproducible y cuyo índice no tiene el análisis de sensibilidad que anuncia el título.

### Qué se le escapa y por qué
1. **Contenido gráfico (material no legible).** R22-R24 (escalas de Stiff, Stiff normalizados, límites de Piper) y R27 (gráfico de cota frente a δ18O) dependen de figuras que en `eia/` son imágenes sin texto. Ninguna observación habla de Stiff ni de Piper. Este es hoy el principal bloque no detectado (3 de 5 R en «no»).
2. **Criterio propio del revisor real.** R3 (si la quebrada es un acuífero secundario), R6 (ubicar la prueba DICTUC), R1 (el salto en la numeración de pozos) y la lectura de R11 y R15 (agua de perforación de los sondajes como recarga) son preguntas de un geólogo que conoce el terreno o que interpreta el texto de otra forma. G7 leyó «sondajes» como conductos hacia el acuífero y no como agua de perforación.
3. **Contradicciones entre secciones.** C17 ve la incoherencia interna de 3.9 y de Xterrae sobre el origen del agua, pero no que 3.8.5 atribuye el agua de los niveles superiores a sondajes y 3.9.6 al aluvial (R29 sigue parcial). Tampoco pide una síntesis integrada de 3.8 y 3.9 (R31).
4. **Secuencia sísmica y exigencia regulatoria.** Siguen faltando la zonificación por respuesta sísmica (Ao), la vulnerabilidad y el riesgo sísmico (R36 y R37). Para el relleno interior mina, el simulado pregunta si requiere PAS 136 y deja abierta la vía del proyecto de explotación, mientras el revisor real exige presentar el PAS (R42). El perfil no fija esa postura.
5. **Granularidad e inflación.** La cobertura sube en parte porque cada observación agrupa muchas subletras: C12 a C20 tienen de 4 a 7 cada una, y hay unas 213 subletras en 52 observaciones, con el triple de texto que el oficio real. Es la granularidad pedida, pero el oficio simulado es mucho más largo que el real y un evaluador que contara por subletra obtendría una precisión menor frente a R1, aunque válida.

### ¿La consolidación perdió aciertos?
- **No.** Usó las 145 observaciones en bruto y la cobertura del consolidado es igual a la del bruto (71,7 %). La regla de no aplanar funcionó: C12 a C20 conservan casi literalmente las solicitudes puntuales de G7 como subletras; R12 se recuperó (en v1 se había perdido); y la pregunta regulatoria de G4-10 volvió como C37 f).
- **Pérdidas menores:** la palabra «vulnerabilidad» de G5-2 sigue sin pasar a C36, aunque R37 no subiría de parcial por eso. La fusión de G7-19, G7-20 y G7-21 en C17 es correcta, pero hace de C17 una observación de 5 subletras con tres R distintas.
- **Un error nuevo de la consolidación:** C29 g) y su evidencia («Reverificado en eia/ completa: no existen los Anexos 9-C a 9-F») convierten en omisión del titular unos anexos que el Cap. 9 declara como parte del EIA. Repite en pequeño el error de v1 con el Anexo 4-D.

### Recomendaciones concretas
1. **Hacer legibles las figuras clave** (Stiff, Piper, δ18O/δ2H, mapas de peligro): extraer las imágenes y pasarlas por un modelo con visión, o pedir al revisor una lista de las figuras que no pudo leer, sin afirmar nada sobre ellas. Es el mayor bloque pendiente (R22-R24, R27 y las anomalías de R39).
2. **Lista de chequeo de hidrogeología con preguntas de terreno:** para cada unidad, si los rellenos de quebrada forman un acuífero secundario; ubicación de toda prueba de bombeo citada; continuidad de la numeración de pozos y sondajes; dirección del flujo profundo en planta y en perfil; y, para cada mecanismo de alumbramiento, si el agua puede venir de la perforación misma.
3. **Cruce explícito entre secciones:** pedir al revisor una tabla «afirmación de 3.8 frente a afirmación de 3.9» sobre el origen del agua y el balance, y una solicitud fija de síntesis integrada de la hidrogeología y la hidroquímica.
4. **Perfil sísmico en cuatro pasos y postura regulatoria:** peligro, zonificación con Ao y PGA, vulnerabilidad y riesgo, como subletras fijas. Para el estéril dispuesto en interior mina, «deberá presentar el PAS 136» como postura por defecto de SERNAGEOMIN Atacama.
5. **Control de la consolidación:** prohibir afirmar que un anexo «no existe» si el índice del EIA lo lista. Además, fijar un tope de unas 5 subletras por observación y separar en observaciones distintas lo que toca R distintas (por ejemplo, partir C17 y C19), para acercar la forma al oficio real sin perder detalle.
6. **Recortar lo periférico:** C5 (transporte desde Mina Santos), C45 (MC2, DGA) y las letras de C52 sobre códigos y exigibilidad (SEA) pueden quedar fuera o reducirse a una línea. El volumen liberado conviene usarlo en la secuencia sísmica.
