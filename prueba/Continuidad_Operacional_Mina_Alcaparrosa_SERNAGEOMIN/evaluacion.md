# Evaluación v3: simulación del pronunciamiento de SERNAGEOMIN, ronda 1 — EIA «Continuidad Operacional Mina Alcaparrosa»

**Verdad de referencia:** ORD. N°3500 (22-06-2017), en 46 filas (R1..R46), las mismas que en la evaluación v2 y en el mismo orden. En la ronda 2 (ORD. N°6753) hay una sola observación: reitera las referencias bibliográficas y los informes citados (= R33).

**Simulado evaluado:** `oficio_simulado.jsonl` / `.md` (C1..C64), consolidado a partir de `sim/verificado.jsonl` (185 observaciones en bruto, G1-G7 y GPAS, todas con citas literales verificadas).

**Criterio** (el de v1 y v2): **completa** = mismo problema y misma solicitud; **parcial** = mismo componente y problema relacionado, con otro foco o menos precisión; **no** = sin coincidencia. Las coincidencias débiles se marcan como parciales o como no. Se mantienen los casos límite fijados antes: R16 es completa aunque falte el plano de unidades, R29 es parcial si no se ve la contradicción entre 3.8 y 3.9, y R42 es parcial si solo se pregunta por el PAS. Por coherencia con R16, R23 es completa en el bruto aunque falte la expresión «en un plano».

## 1. Métricas principales

| Métrica | Consolidado (C1..C64) | Bruto (185 obs.) |
|---|---|---|
| R completas | 21 | 24 |
| R parciales | 22 | 19 |
| R no detectadas | 3 | 3 |
| **Cobertura ponderada** (C + 0,5·P)/46 | **69,6 %** | **72,8 %** |
| Cobertura de las R sobre PAS (R42-R46, n=5) | 90,0 % (4 C, 1 P) | 90,0 % |
| R cubiertas gracias a figuras (`fig_*.txt`) | 2 (R22 y R23, ambas parciales) | 2 (R22 y R23, ambas completas) |

| Clase del consolidado | n | % |
|---|---|---|
| acierto_r1 | 24 | 37,5 % |
| anticipa_posterior | 0 | 0,0 % |
| valida_no_levantada | 36 | 56,3 % |
| fuera_de_competencia | 4 | 6,3 % |
| dudosa | 0 | 0,0 % |
| **Total** | **64** | 100 % |

- **Precisión útil** = (24 + 0 + 36)/64 = **93,8 %**.
- anticipa_posterior = 0: la ronda 2 solo pide R33, que ya estaba en la ronda 1, y además **ninguna C pide de forma general las referencias y los informes citados** (en v2 lo hacía C51).
- Se verificó en `eia/` la evidencia de 21 valida_no_levantada (C1, C2, C10, C14, C22, C23, C25, C26, C36, C39, C40, C42, C46, C47, C49, C53, C56, C57, C59, C62 y C64) y de 8 aciertos (C11, C12, C13, C15, C16, C17, C19 y C48). Las demás válidas repiten evidencia ya verificada en v2. Algunas comprobaciones: los 6 vértices de la Tabla 2-1 del Anexo 9-A encierran **1,88 ha** (recalculado), el vértice N°3 falta y «Falta Figura» aparece en el Anexo 9-A. También se comprobaron 90+133+1+14 = 238 análisis frente a 228 declarados, el texto de E.1.1.1 (136-408 L/s) frente a la Tabla E-2 (64-199 L/s), el Pozo 8 (117 m de profundidad y nivel de 122,1 m) y el Mn de 55 mg/L frente a «No» en la Tabla 3.9-6. No se encontró ninguna premisa falsa.
- **Volumen:** 64 observaciones con 148 subletras y 48,8 kB, frente a 46 filas y unos 26 kB del oficio real (con membretes). Hay 31 de 64 observaciones de hidrogeología (48 %), frente a 34 de 46 (74 %) en el real.
- **Uso de figuras:** de las 41 figuras descritas, solo tres se citaron como evidencia (fig_3_9_p22, p23 y p27, en G7-15 y G7-20).

## 2. Tabla R × (consolidado, bruto)

| R | N° oficio | Resumen | Consolidado | Bruto | v2 cons. | Justificación |
|---|---|---|---|---|---|---|
| R1 | 1a | Aclarar ubicación de pozos 1-7, 9-11 y 13 | P C11 | P G7-1 | P | C11 a) pide justificar la selección de pozos frente al catastro de 33 pozos, pero no advierte el salto de numeración ni pide ubicar los pozos faltantes. |
| R2 | 1b | Enviar toda la información hidrogeológica de pozos del área de influencia | P C11 | P G7-1 | **C** | C11 a) pide justificar la selección y hacer campañas sincrónicas; no pide entregar para todos los pozos la información disponible (coordenadas, habilitación, niveles, pruebas). v2 (C12 d) sí lo pedía. |
| R3 | 2 | Aclarar si los depósitos de la quebrada son acuífero secundario y su relación | — | — | — | Nadie plantea los rellenos de la quebrada como acuífero secundario. |
| R4 | 3 | Escurrimiento en roca: dirección, gradiente y características hidráulicas | **C** C13, C11 | **C** G7-5, G7-1 | **C** | C13 a) pide caracterizar hidráulicamente la roca por litología y fracturamiento con ensayos in situ; C11 a)-b) piezometría e isopiezas en roca fracturada con gradientes. |
| R5 | 4 | Describir con más profundidad las pruebas de bombeo | **C** C12 | **C** G7-4 | **C** | C12 pide los ensayos de bombeo de los pozos 8, 12 y 14 con curvas, métodos y espesores. Falta el coeficiente de almacenamiento y los pozos de observación (mismo criterio que v2). |
| R6 | 5 | Ubicar la prueba de bombeo DICTUC (2010) | — | — | — | DICTUC no se menciona en ninguna observación. |
| R7 | 6 | Estructuras conductoras en figura: orientación, manteo, abertura y relleno | P C13, C7 | P G7-6, G2-4 | P | C13 b) pide fundamentar la geometría 3D y espesores de fallas (núcleo y zona de daño) y C7 b) familias y buzamientos; no la figura de estructuras con abertura y relleno. |
| R8 | 7a | Argumentos para K = 10^-7 m/d (roca) y 3x10^3 m/d | **C** C13 | **C** G7-5 | **C** | C13 a) cuestiona el 3.000 m/d (si es conductividad de falla o flujo por sondaje) y pide respaldar cálculo y diferenciar unidades de roca con ensayos. No cita el 10^-7 de forma explícita. |
| R9 | 7b | Ubicar en plano y perfiles los 'sectores acotados' de circulación en fallas | P C13 | P G7-6 | P | C13 b)-c) piden geometría de fallas y perfiles de conectividad donde las labores las intersecten; no ubicar los sectores acotados en plano y perfiles. |
| R10 | 7c | Antecedentes de sondajes y método de permeabilidad en fracturas (GE 200) | **C** C13 | **C** G7-5 | **C** | C13 a): aclarar si el valor de §3.8.4.2 es conductividad de falla o flujo por un sondaje y respaldar cálculo, geometría, aforo y presión. |
| R11 | 8a | Justificar que el agua de niveles superiores viene del agua de perforación | P C16 | P G7-10 | P | C16 a) pide no atribuir orígenes sin evidencia y sustentar los aportes con mezclas e isótopos; no plantea el agua de perforación de los sondajes. |
| R12 | 8b | Justificar la recarga por precipitación de 0,05 L/s y enviar Xterrae (2016) | — | — | **C** | Nadie menciona la recarga de 0,05 L/s ni la califica de despreciable. Regresión respecto de v2 (C16 c). La recarga de C14 b) es la del acuífero aluvial (riego, redes), otro balance. |
| R13 | 9 | Dirección y sentido del flujo regional profundo en perfil y planta | P C11, C23 | P G7-1, G7-24 | P | C11 b) pide isopiezas y gradientes y C23 a) discute el flujo regional sur-norte en el modelo; nadie pide dibujar el flujo regional profundo de la Fig. 3.8-7 en perfil y planta. |
| R14 | 10a | Argumentos para los caudales de recarga y descarga (Tabla 3.8-5) | **C** C16, C15 | **C** G7-10, G7-9 | **C** | C16 a) pide sustentar los 7,9 y 1,8 L/s de la Tabla 3.8-5 con aforos, mezclas e isótopos; C15 reelaborar ese balance. |
| R15 | 10b | Incluir en el balance la recarga por sondajes | P C15 | P G7-9 | P | C15 pide distinguir alumbramiento bruto, agua acumulada y recirculación; no incluye como recarga el agua aportada por los sondajes. |
| R16 | 11 | Plano de unidades hidrogeológicas e isopiezas (sedimentos y roca) | **C** C11, C13 | **C** G7-1, G7-5 | **C** | C11 b) pide mapas de isopiezas y gradientes para el aluvial y el macizo; C13 a) diferenciar unidades de roca. Falta el plano de unidades (mismo criterio que v2). |
| R17 | II-1 | HCO3 inferido con error 0 %; balance iónico de muestras con HCO3 | **C** C18 | **C** G7-14 | **C** | C18 a): rectificar la inferencia de bicarbonato con balance de 0 %, informar alcalinidad medida y errores por muestra. |
| R18 | II-2 | Nomenclatura de cota para todas las muestras N | P C16 | P G7-17 | P | C16 c) pide cota por muestra en los datos isotópicos; no la nomenclatura homogénea de la Tabla 3.9-2. |
| R19 | II-3 | Incluir los análisis isotópicos en la Tabla 3.9-3 | **C** C16 | **C** G7-17 | **C** | C16 c): entregar los isótopos individuales de 2015 y 2016 con fecha, cota y estándar. |
| R20 | II-4 | Inconsistencia Cu: eje 0-2 mg/L frente a '10 y 100 mg/l' del texto | **C** C19 | **C** G7-21 | **C** | C19 b) detecta mg/L en el texto frente a µg/L en la tabla y pide verificar unidades. Se detectó por los números, no por la figura (G7-21 no cita fig_p17, aunque esa descripción ya marcaba la inconsistencia). |
| R21 | II-5 | Correlación de parámetros con hitos del proyecto | **C** C17 | **C** G7-23 | **C** | C17 c) pide explicar el alza de sulfato y salinidad aguas abajo desde 2005 'sin descartar efectos diferidos por mera comparación visual'. |
| R22 | II-6a | Justificar escalas distintas en los diagramas de Stiff | P C18 | **C** G7-15 | — | G7-15 (evidencia fig_p22 y fig_p23) detecta 'escalas inconsistentes entre paneles (30, 14, 20 y 20 meq/L)' y pide homogeneizarlas para poder comparar. En el consolidado queda solo 'escalas comparables' dentro de C18 a), sin decir que hoy son distintas. |
| R23 | II-6b | Stiff normalizados con la misma escala, en un plano | P C18 | **C** G7-15 | — | G7-15 pide homogeneizar las escalas o una matriz a escala común (falta 'en un plano', mismo criterio que R16). C18 a) lo reduce a actualizar los Stiff 'con escalas comparables' tras corregir el HCO3. |
| R24 | II-7a | Incluir los límites del Piper para clasificar las aguas | P C16, C18 | P G7-16, G7-15 | — | C16 b) objeta la clasificación 'estrictamente clorurada cálcica' y pide una clasificación reproducible con porcentajes equivalentes; G7-15 pide documentar las proporciones del Piper. No pide los límites del diagrama (la descripción de fig_p25 ya decía 'el Piper no muestra límite'). |
| R25 | II-7b | Antecedentes y valores de la muestra 'Agua excedente' del Piper | P C28 | P G7-35 | **C** | C28 a) pide caracterizar el agua bombeada a la piscina, pero nadie nota que la muestra 'Agua excedente' del Piper no tiene datos, aunque fig_p25 la lista en la leyenda. Regresión respecto de v2 (C42 b). |
| R26 | II-8a | Cotas de las muestras y desviación respecto de la LAMM | **C** C16 | **C** G7-17 | **C** | C16 c): cota por muestra, comparación con la Línea Meteórica Local y explicar el comportamiento de A3/N60 (isótopos enriquecidos). |
| R27 | II-8b | Gráfico cota frente a δ18O | P C16 | P G7-17 | P | C16 c) pide tabular cota y δ18O por muestra; no el gráfico. fig_p30 estaba disponible y nadie la citó. |
| R28 | II-9 | Columna de total de mediciones y % que supera la NCh 409 | P C19 | **C** G7-22 | P | G7-22 pide 'por punto y fecha los incumplimientos y el universo evaluado' de la Tabla 3.9-6 (excedencias más denominador). C19 c) conserva las excedencias por pozo y fecha pero pierde 'el universo evaluado'. |
| R29 | II-10 | Contradicción 3.8/3.9 sobre el origen del agua de niveles superiores | P C16 | P G7-10 | P | C16 a) / G7-10: 'no asumir que toda el agua de las galerías altas es aluvial'. Pide justificar la atribución aluvial, pero no señala la contradicción con 3.8.5 (sondajes). |
| R30 | II-11 | Características fisicoquímicas y uso del agua excedente | **C** C28 | **C** G7-35 | **C** | C28 a): series de caudal y química completa del agua bombeada a la piscina y usada en humectación y procesos. |
| R31 | II-12a | Síntesis integrada de hidrogeología e hidroquímica | P C16 | P G7-10, G7-17 | P | C16 pide sustentar los aportes con mezclas e isótopos (integración parcial); no una síntesis integrada de 3.8 y 3.9. |
| R32 | II-12b | Antecedentes de WB1, WB2 y Pozo 14 (profundidad, estratigrafía, habilitación) | P C17 | P G7-12 | P | C17 a): individualizar los pozos que integran WB2 (8, 12 y 14), sus tramos y posición hidráulica; falta profundidad y estratigrafía de WB1. |
| R33 | II-12c | Completar referencias y enviar los informes citados | P C12 | P G7-4 | **C** | Solo hay pedidos puntuales de informes (C12: informes de bombeo; C49 a): informe CCMO 2014, de otro capítulo). No hay un pedido general de referencias de 3.8 y 3.9, que es justo lo que SERNAGEOMIN reiteró en la ronda 2. Regresión respecto de v2 (C51). |
| R34 | II-13 | Actualizar evaluación de impactos y medidas | P C30, C26 | P G6-2, G7-31, G5-13 | P | Pide revisar la magnitud de IHGOP1 y sus medidas y recalcular el incremento, pero no la cláusula general de arrastre. |
| R35 | III-1a | Análisis de peligro sísmico en la línea de base | **C** C7 | **C** G2-5 | **C** | C7 c): peligro sísmico, sismicidad histórica e instrumental, fuentes y actividad de fallas en §3.5.4.3. |
| R36 | III-1b | Zonificación por respuesta sísmica, Ao, PGA y parámetros de diseño | P C48, C7 | P G3-9, G2-6, GPAS-8 | P | C48 pide PGA, sismo de diseño y condiciones de sitio del botadero; falta la zonificación por respuesta sísmica (Ao). |
| R37 | III-1c | Vulnerabilidad y estudio de riesgo sísmico | P C8, C62 | P G2-7, GPAS-21 | P | Hay exposición de obras y accesos (C8 c, C62 a con amenaza sísmica del estado final), pero no vulnerabilidad ni riesgo sísmico. |
| R38 | III-2 | Evaluación geotécnica de deslizamientos | **C** C8 | **C** G2-8 | **C** | C8 b): justificar el 'muy bajo peligro' de deslizamientos con laderas, estratificación, discontinuidades y fallas. |
| R39 | III-3a | Detalle metodológico de flujos de detritos | **C** C9 | **C** G2-9 | **C** | C9 a)-c): cuantificar material movilizable, condiciones desencadenantes y alcance, con mapas. No menciona las anomalías de la Fig. 3.5-6. |
| R40 | III-3b | Peligro de remoción del material acopiado por erosión o aluvión | **C** C52 | **C** G2-19, G3-10, GPAS-11 | **C** | C52 b): franja libre ante crecidas con sedimentos, erosión basal y contacto con estériles. |
| R41 | III-4 | Contingencias para el peor escenario aluvial y de remociones | **C** C37 | **C** G2-11, G6-14, G6-15 | **C** | C37: inventario, medidas, rutas y zonas seguras ante caídas de rocas, flujos detríticos e inundaciones. |
| R42 | PAS136-1 | Presentar el PAS para la deposición de estéril interior mina | P C44 | P GPAS-2, G4-3, G3-4 | P | C44 b) pregunta si el 'Botadero Interior Mina' requiere PAS 136 o es relleno amparado por el proyecto de explotación; el real exige presentar el PAS (mismo criterio que v2). |
| R43 | PAS136-2 | Cronograma de fases de crecimiento del Botadero N°1 | **C** C45 | **C** GPAS-3, G4-4, G3-3 | **C** | C45 a) y c): balance anual 2018-2022 y fases de llenado con controles topográficos. |
| R44 | PAS136-3 | Pruebas que avalen no implementar obras de manejo de aguas | **C** C51, C50 | **C** GPAS-10, G6-23, G3-11 | **C** | C51 fundamenta el descarte de aguas de contacto e infiltraciones y exige diseñar el manejo o justificarlo; C50 la caracterización geoquímica. |
| R45 | PAS137-1 | Estabilidad del botadero al usar su estéril para el cierre | **C** C61 | **C** G3-20, G1-18 | **C** | C61: volúmenes a retirar, secuencia y estabilidad en condiciones intermedias y final. |
| R46 | PAS137-2 | Estabilidad física y química del estéril depositado en interior mina | **C** C44, C58, C60 | **C** GPAS-2, GPAS-14, G3-19 | **C** | C44 b): controles de estabilidad física y química del 'Botadero Interior Mina'; C58 a) rellenos al cierre; C60 a) geoquímica de rellenos. |

Leyenda: **C** = completa, P = parcial, — = no.

### Comentarios sobre la división en filas
- Las 46 filas siguen fielmente la numeración del oficio; no hay filas mal unidas ni partidas.
- R8 y R10 se refieren al mismo valor del EIA («3x103 m/d», §3.8.4.2), pero el oficio lo transcribe en R10 como «3 x 10-3 m/d». Es una errata del oficio, no de la fila.
- R29 junta dos pedidos: señalar la contradicción entre 3.8 y 3.9 y justificar el origen aluvial. El simulado cubre solo el segundo.
- R34 (II-13) y R41 (III-4) son cláusulas de arrastre.
- La mitad de R12 (enviar Xterrae 2016) era innecesaria: el informe está en el EIA como Apéndice 4D.1.

## 3. Clasificación del consolidado

| C | Clase | R que cubre | Evidencia verificada | Nota |
|---|---|---|---|---|
| C1 | valida_no_levantada | — | sí | Alcance de la modificación. Verificados 'Septiembre del año 2016' (Res. 2791/2014), 0,35 ha (Res. 394/2014) frente a 4,9 ha (Cap. 1). |
| C2 | valida_no_levantada | — | sí | Verificados 1,394 Mt/año (Tabla 1.7-2) frente a 10 Mt de reservas. |
| C3 | valida_no_levantada | — | en v2 | Planos de labores y 'sin nuevas obras' frente a nuevos accesos (v2 C3). |
| C4 | valida_no_levantada | — | no | Capacidad del sistema de drenaje y piscinas ante caudales mayores. Seguridad minera con efecto ambiental. |
| C5 | valida_no_levantada | — | en v2 | Área de influencia de geología y vibraciones (isófona 45 dB). v2 C6. |
| C6 | valida_no_levantada | — | en v2 | Área de influencia hidrogeológica y extensión de IHGOP1 (v2 C7). Competencia compartida con la DGA. |
| C7 | acierto_r1 | R35; R7 (P); R36 (P) | no | Peligro sísmico casi literal a III-1a. |
| C8 | acierto_r1 | R38; R37 (P) | no | Deslizamientos y caída de bloques. |
| C9 | acierto_r1 | R39 | no | Flujos detríticos e inundación. |
| C10 | valida_no_levantada | — | sí | Verificados 114,7 mm a 100 años y 138,8 mm a 200 años (Tabla 3.7-5) frente a '139 mm' de la síntesis y PMP de 225 mm. |
| C11 | acierto_r1 | R4, R16; R1, R2, R13 (P) | sí | Verificado Pozo 8: profundidad 117 m y nivel 122,1 m el 30-09-14 (c). |
| C12 | acierto_r1 | R5; R33 (P) | sí | Verificado K = 17 m/d en Anexo 4D frente a 28-100 m/d de Tabla 3.8-3. |
| C13 | acierto_r1 | R4, R8, R10; R7, R9 (P) | sí | Verificados '3x103 m/d' (3.8.4.2), espesor de 20 m (4D) frente a 150 m (4D.1). |
| C14 | valida_no_levantada | — | sí | Verificado: el texto de E.1.1.1 da 136-408 L/s y la Tabla E-2 da 64-199 L/s; E.1.2.1 da 65,5-196,5 frente a 31-95 L/s. Balance del acuífero regional: solapa con la DGA. |
| C15 | acierto_r1 | R14; R15 (P) | sí | Balance de la mina (9,7 L/s frente a ~15 L/s drenados). |
| C16 | acierto_r1 | R14, R19, R26; R11, R18, R24, R27, R29, R31 (P) | sí | Observación muy cargada: toca 9 R. Facies 'cloruradas cálcicas' de A2, A4, N40, N120 verificadas en 3.9. |
| C17 | acierto_r1 | R21; R32 (P) | sí | Verificado 90+133+1+14 = 238 análisis frente a 228 declarados (3.9.4). |
| C18 | acierto_r1 | R17; R22, R23 (P) | no | HCO3 inferido con 0 %. Absorbe G7-15 (Stiff) y lo diluye. |
| C19 | acierto_r1 | R20; R28 (P) | sí | Verificados Mn máx. 55 y 2,73 mg/L frente a 'No' en Tabla 3.9-6; A2 27,90 g/L (D-4) frente a 9.704 mg/L (Anexo 3.9-A). |
| C20 | valida_no_levantada | — | no | Suma de impactos (art. 11 ter) en macizo, estériles y drenaje; forma de SEA, fondo de SERNAGEOMIN. |
| C21 | valida_no_levantada | — | en v2 | Vibraciones sobre estabilidad de laderas; cierre con vibraciones en la matriz causa-efecto. |
| C22 | valida_no_levantada | — | sí | Verificada la Tabla 1-9 'en tercios de octava' frente a DIN 4150-3/1999 (v2 C43). |
| C23 | valida_no_levantada | — | sí | Verificadas las cargas constantes de 350 y 310 m s.n.m. (4D). |
| C24 | valida_no_levantada | — | en v2 | Calibración con solo dos caudales agregados (v2 C38). |
| C25 | valida_no_levantada | — | sí | Verificada anisotropía 0,01 asumida en fallas (4D l. 637); sin sección de sensibilidad (v2 C38). |
| C26 | valida_no_levantada | — | sí | Verificados Tabla 4-3 (TOTAL 1,47/4,41; GE200 1,30/3,56), texto 3,56 y 2,09 L/s, factor 34 % y 'Total corregido 3,99 / 12,10'. |
| C27 | valida_no_levantada | — | en v2 | Régimen transitorio y sellado no comprometido (v2 C40). |
| C28 | acierto_r1 | R30; R25 (P) | no | Calidad del agua bombeada y usada en humectación y proceso. |
| C29 | valida_no_levantada | — | en v2 | Estabilidad global del edificio minero y subsidencia (art. 11). v2 C37 sin la letra f). |
| C30 | acierto_r1 | R34 (P) | no | 4 L/s sin proyecto frente a 15 L/s; revisar IHGOP1 y medidas. Acierto débil (solo cláusula II-13). |
| C31 | valida_no_levantada | — | en v2 | Recalificar IHGCI1 con simulación transitoria (v2 C32). |
| C32 | acierto_r1 | R44, R46 (refuerzo) | no | Estabilidad química de estériles y rellenos en el descarte del art. 6 c) y f). |
| C33 | fuera_de_competencia | — | no | Dimensionamiento de la compensación MC2: materia de la DGA y el SEA (mismo criterio que v2 C45), aunque a)-b) tocan el balance de la mina. |
| C34 | fuera_de_competencia | — | no | Equivalencia de MC2: fuente externa, punto de restitución, infiltración. DGA. |
| C35 | fuera_de_competencia | — | no | Oportunidad y duración de MC2. DGA y SEA. |
| C36 | valida_no_levantada | — | sí | Verificada la ficha MINS3 (Cap. 6): actualización anual del modelo basada en el caudal de piscina. |
| C37 | acierto_r1 | R41 | no | Contingencias ante peligros geológicos. |
| C38 | valida_no_levantada | — | no | Contingencia ante irrupción de agua y falla del drenaje (D.S. 132 con efecto ambiental). |
| C39 | valida_no_levantada | — | sí | Verificado: el diagrama del Anexo 7-A aún indica 'CONAMA'. La letra b) (avisos) es más de la SMA. |
| C40 | valida_no_levantada | — | sí | Verificada Tabla 8.2-4 'hasta el año 2022'. Red de seguimiento: solapa con la DGA. |
| C41 | fuera_de_competencia | — | no | Indicador de cumplimiento de MC2: SMA y DGA. |
| C42 | valida_no_levantada | — | sí | Verificados punto base 'Candelaria' y frecuencia 'Anual' (Cap. 8) y coordenadas distintas de Punto 6 y Punto Base (~40 m). |
| C43 | valida_no_levantada | — | en v2 | D.S. 132/2002 en el plan de cumplimiento: competencia directa. |
| C44 | acierto_r1 | R46; R42 (P) | no | Alcance del PAS 136: acopio transitorio (válida) y botadero interior mina (R42, R46). |
| C45 | acierto_r1 | R43 | no | Balance de estériles y fases de llenado. |
| C46 | valida_no_levantada | — | sí | Verificado: los 6 vértices de la Tabla 2-1 (sin el N°3) encierran 1,88 ha, frente a 3,4/3,7 ha declaradas. |
| C47 | valida_no_levantada | — | sí | Verificados C = 40 kPa 'utilizado por otras empresas ... hasta 16 m' y aluvio 50 kPa (§2.9.1) frente a 0,126 MPa (Tabla 2-9). |
| C48 | acierto_r1 | R36 (P) | sí | Verificado KH = 0,2g por 'sismo 8,5 Richter' sin estudio de amenaza. |
| C49 | valida_no_levantada | — | sí | Verificado FS 1,68 con cohesión 40 kPa, perfil único A (Slide 6.1). |
| C50 | acierto_r1 | R44, R46 (refuerzo) | no | Estabilidad química del botadero en la evaluación, no en el cierre. |
| C51 | acierto_r1 | R44 | no | Descarte de aguas de contacto e infiltraciones. |
| C52 | acierto_r1 | R40 | no | Estabilidad hidráulica del botadero frente a crecidas y flujos. |
| C53 | valida_no_levantada | — | sí | Verificado 'Falta Figura' en la Figura 2-10 del Anexo 9-A. |
| C54 | valida_no_levantada | — | no | Seguimiento de estabilidad del botadero en operación. |
| C55 | valida_no_levantada | — | en v2 | Alcance del PAS 137 que excluye el Botadero N°1. |
| C56 | valida_no_levantada | — | sí | Verificado: los 9,7 ha del Anexo 9-B son solo instalaciones superficiales. |
| C57 | valida_no_levantada | — | sí | Verificado '4 años (año 2017)' en la Res. 394/2014 frente al término en 2022. |
| C58 | acierto_r1 | R46 | no | Estabilidad física de caserones y rellenos al cierre (como v2 C31). |
| C59 | valida_no_levantada | — | sí | Verificado: 1.8.3 'no se espera la generación de efluentes líquidos' frente a alumbramientos persistentes (Cap. 4). |
| C60 | acierto_r1 | R46 (refuerzo química) | no | Estabilidad química de rellenos y labores al cierre. |
| C61 | acierto_r1 | R45 | no | Diseño final del botadero tras retirar estéril. |
| C62 | valida_no_levantada | — | sí | Canales perimetrales aprobados (Res. 612/2009 y 394/2014) no recogidos en el cierre. |
| C63 | valida_no_levantada | — | en v2 | Seguimiento de cierre: dos pozos y frecuencia bimestral. |
| C64 | valida_no_levantada | — | sí | Verificados 'inspecciones visuales' (Cap. 1 l. 3059) frente a 'se controlará topográficamente' (Res. 394/2014). |

## 4. Cobertura por tema

| Tema | R | n | Consolidado (C/P/no) | Cobertura cons. | Cobertura bruto | v2 cons. |
|---|---|---|---|---|---|---|
| T1 Hidrogeología: pozos, unidades y parámetros (3.8.4) | R1–R10, R16 | 11 | 5/4/2 | 63,6 % | 63,6 % | 68,2 % |
| T2 Hidrogeología: balance hídrico y flujos (3.8.5) | R11–R15 | 5 | 1/3/1 | 50,0 % | 50,0 % | 70,0 % |
| T3 Hidroquímica: línea de base de calidad de agua (3.9) | R17–R30 | 14 | 6/8/0 | 71,4 % | 82,1 % | 64,3 % |
| T4 Síntesis, antecedentes, referencias y arrastre | R31–R34 | 4 | 0/4/0 | 50,0 % | 50,0 % | 62,5 % |
| T5 Peligro y riesgo sísmico | R35–R37 | 3 | 1/2/0 | 66,7 % | 66,7 % | 66,7 % |
| T6 Remociones, flujos de detritos y aluviones | R38–R40 | 3 | 3/0/0 | 100,0 % | 100,0 % | 100,0 % |
| T7 Contingencias ante riesgos naturales | R41 | 1 | 1/0/0 | 100,0 % | 100,0 % | 100,0 % |
| T8 PAS 136 (Botadero N°1 y estéril interior mina) | R42–R44 | 3 | 2/1/0 | 83,3 % | 83,3 % | 83,3 % |
| T9 PAS 137 (estabilidad en el cierre) | R45–R46 | 2 | 2/0/0 | 100,0 % | 100,0 % | 100,0 % |

**PAS (R42-R46):** 90,0 % en el consolidado y en el bruto (R43-R46 completas; R42 parcial). Es la misma cifra que en v2. El revisor dedicado al PAS (GPAS, 24 observaciones) sumó mucho detalle verificable (C44 a C64: polígono de 1,88 ha, cohesiones, canales perimetrales, control topográfico). Pero no cambió la única fila de PAS que estaba pendiente, R42: sigue preguntando si el relleno interior mina requiere PAS 136 en vez de exigir que se presente.

**Aporte de figuras:** 2 R cubiertas (R22 y R23), gracias a G7-15, cuya evidencia son las descripciones fig_3_9_p22 y p23 («Escalas inconsistentes entre paneles (30, 14, 20 y 20 meq/L)»). En el bruto las dos son completas; en el consolidado bajan a parciales. G7-20 (fig_p27) aporta una observación válida (TDS de A2: 27,90 g/L frente a 9.704 mg/L) que no corresponde a ninguna R. Las descripciones de otras figuras ya contenían lo que pedían R20 (fig_p17: «Inconsistencia texto/figura en Cu»), R24 (fig_p25: «el Piper no muestra … límite»), R25 (fig_p25: «Agua excedente» en la leyenda) y R27 (fig_p30), pero ningún revisor las citó.

## 5. Conclusiones

### Qué detecta bien
- **Hidroquímica (R17-R30):** es el tema que más sube. Pasa de 64,3 % (v2) a 71,4 % en el consolidado y a **82,1 %** en el bruto, sin ninguna R en «no». Por primera vez aparecen los diagramas de Stiff (R22 y R23, desde las figuras) y la clasificación de facies (R24 parcial). Se mantienen los hallazgos finos de v2: HCO3 con error 0 % (R17), Cu en mg/L frente a µg/L (R20), tendencias frente a hitos (R21), línea meteórica (R26) y agua excedente (R30). Además, G7-22 recupera el denominador de la Tabla 3.9-6 (R28).
- **Núcleo geológico, minero y PAS (R35-R46):** igual que en v1 y v2, con 9 completas y 3 parciales. La cobertura PAS es del 90 %.
- **Precisión alta y verificable (93,8 %):** hay 36 válidas no levantadas, todas con citas literales, y en esta revisión no apareció ninguna premisa falsa. El simulado va más allá del oficio real en el modelo numérico (C23-C27), la contabilidad de la Tabla 3.9-1 (C17 b), el polígono del botadero (C46), los parámetros geotécnicos (C47) y la coherencia con la Res. 394/2014 (C57, C62-C64).

### Qué se le escapa y por qué
1. **Retrocede en hidrogeología de 3.8 (T1, T2, T4) frente a v2.** Cuatro R bajan: R12 (recarga de 0,05 L/s) pasa de completa a «no»; R2 (enviar la información de todos los pozos), R25 (muestra «Agua excedente» sin datos) y R33 (informes citados) pasan de completa a parcial. T2 cae de 70 % a 50 % y T4 de 62,5 % a 50 %. En v3, el revisor G7 se fue hacia el modelo numérico y el Apéndice 4D.1 (C14, C23-C27), y dejó de leer línea por línea las frases de 3.8.5 que el revisor real objetó.
2. **R33, lo único que SERNAGEOMIN reiteró en la ronda 2, ya no se pide de forma general.** Ninguna regla obliga a listar los informes citados en 3.8 y 3.9. En v2 sí la había, y por eso salía C51.
3. **Las figuras están descritas pero casi no se usan:** solo se citan 3 de 41. R20 se detectó por los números y no por la figura. R24, R25 y R27 tenían la evidencia en las descripciones (Piper sin límites, «Agua excedente» en la leyenda, gráfico δ18O/δ2H) y nadie la tomó.
4. **Siguen sin detectarse las preguntas de criterio de terreno:** R3 (quebrada como acuífero secundario), R6 (ubicar la prueba DICTUC), R1 (salto en la numeración de pozos), R11 y R15 (agua de perforación como recarga). También siguen parciales la secuencia sísmica (R36: Ao y zonificación; R37: vulnerabilidad y riesgo) y la exigencia del PAS del relleno interior mina (R42).

### ¿La consolidación perdió aciertos?
- **Sí, 1,5 R ponderadas (3,2 pp): del 72,8 % del bruto al 69,6 % del consolidado.**
  - G7-15 (escalas de Stiff) se fusionó en C18, que trata del HCO3, y el defecto quedó reducido a «escalas comparables». Por eso R22 y R23 bajan de completa a parcial.
  - De G7-22 se perdió «el universo evaluado», y R28 baja de completa a parcial.
  - También se perdió el recálculo numérico de G7-31 (4,32 y 13,74 L/s frente a 3,99 y 12,10 L/s), que no afecta a ninguna R pero era la prueba más fuerte de C26.
- En v2 el bruto y el consolidado empataban (71,7 %). En v3 la consolidación diluye la información precisamente en las R que dependen de figuras, que eran lo nuevo de esta versión.
- La agrupación es excesiva en C16, que toca 9 R distintas (R11, R14, R18, R19, R24, R26, R27, R29 y R31). Sus subletras son correctas, pero así se esconden pedidos que el oficio real separa.

### Recomendaciones
1. **No fusionar observaciones que nacen de figuras con observaciones de texto:** toda observación con evidencia `fig_*` debe quedar como observación o subletra propia, con el defecto escrito tal cual («escalas distintas: 30, 14, 20 y 20 meq/L»). Así se recuperan R22, R23 y R28 sin ningún costo en precisión.
2. **Barrido obligatorio de las descripciones de figuras:** para cada `fig_*.txt` cuyo campo ANOMALÍAS no esté vacío, contrastarlo con el texto y emitir una observación o descartarla de forma explícita. Habría capturado R20 por la figura, R24 (límites del Piper), R25 («Agua excedente») y R27.
3. **Restaurar las reglas de v2 que se perdieron:** (a) pedir siempre los informes citados en 3.8 y 3.9 (R33, que se reitera en la ronda 2); (b) recorrer línea por línea cada valor del balance de 3.8.5 (recarga de 0,05 L/s, mecanismos de alumbramiento); (c) cuando el EIA cita un catastro, pedir la información de todos los pozos (R2).
4. **Repartir el esfuerzo de G7:** separar la línea de base de 3.8 y 3.9 del modelo numérico (4D y 4D.1), para que el detalle del modelo, válido pero no pedido en la ronda 1, no desplace las preguntas de línea de base.
5. **Mantener las recomendaciones pendientes de v2:** la secuencia sísmica en cuatro pasos (peligro, zonificación con Ao, vulnerabilidad, riesgo); «deberá presentar el PAS 136» como postura por defecto para el estéril dispuesto en interior mina; y sacar del oficio las observaciones sobre MC2 (C33-C35 y C41, que son de la DGA y la SMA). Esto último subiría la precisión al 100 % del resto.

## 6. v2 (Claude) frente a v3 (Codex + figuras + verificación + PAS)

| Métrica | v2 consolidado | v3 consolidado | v3 bruto | Cambio v2→v3 cons. |
|---|---|---|---|---|
| Observaciones consolidadas (bruto) | 52 (145) | 64 (185) | — | +12 (+40) |
| R completas / parciales / no | 25 / 16 / 5 | 21 / 22 / 3 | 24 / 19 / 3 | -4 / +6 / -2 |
| **Cobertura ponderada total** | **71,7 %** | **69,6 %** | 72,8 % | **-2,1 pp** |
| T1 Hidrogeología: pozos, unidades, parámetros (n=11) | 68,2 % | 63,6 % | 63,6 % | -4,6 pp |
| T2 Balance hídrico y flujos (n=5) | 70,0 % | 50,0 % | 50,0 % | -20,0 pp |
| **T3 Hidroquímica R17-R30 (n=14)** | **64,3 %** (7/4/3) | **71,4 %** (6/8/0) | **82,1 %** (9/5/0) | **+7,1 pp** (bruto +17,8) |
| **Figuras R22-R24 y R27 (n=4)** | **12,5 %** (0/1/3) | **50,0 %** (0/4/0) | **75,0 %** (2/2/0) | **+37,5 pp** (bruto +62,5) |
| T4 Síntesis, referencias, arrastre (n=4) | 62,5 % | 50,0 % | 50,0 % | -12,5 pp |
| T5 Sísmico (n=3) | 66,7 % | 66,7 % | 66,7 % | 0 |
| T6 Remociones y aluviones (n=3) | 100 % | 100 % | 100 % | 0 |
| T7 Contingencias (n=1) | 100 % | 100 % | 100 % | 0 |
| T8 PAS 136 (n=3) | 83,3 % | 83,3 % | 83,3 % | 0 |
| T9 PAS 137 (n=2) | 100 % | 100 % | 100 % | 0 |
| Cobertura PAS (R42-R46) | 90,0 % | 90,0 % | 90,0 % | 0 |
| R cubiertas por figuras | 0 | 2 (P) | 2 (C) | +2 |
| **Precisión útil** | **96,2 %** (25+0+25)/52 | **93,8 %** (24+0+36)/64 | — | -2,4 pp |
| acierto / valida / fuera / dudosa | 25 / 25 / 2 / 0 | 24 / 36 / 4 / 0 | — | |
| Pide los informes citados (R33 = ronda 2) | sí (C51) | no (solo parcial) | no | regresión |

**Lectura:** v3 gana donde apuntaba, que es la hidroquímica y las figuras. R22, R23 y R24 salen de «no» y, en el bruto, la hidroquímica llega a 82 %. Pero pierde en la hidrogeología de 3.8 y en las referencias (R2, R12, R25 y R33) y la consolidación diluye lo que aportan las figuras. El saldo total queda en -2,1 pp en el consolidado y +1,1 pp en el bruto frente a v2. La precisión baja 2,4 pp por las cuatro observaciones de MC2 (DGA), no por errores: hay más válidas no levantadas (36 frente a 25) y no hay ninguna dudosa. Las mejoras de v3 suman sobre v2 si se combinan con sus reglas (referencias y lectura de 3.8.5) y si no se fusionan las observaciones que vienen de figuras.
