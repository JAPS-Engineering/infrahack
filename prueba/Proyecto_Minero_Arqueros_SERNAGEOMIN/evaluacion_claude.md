# Evaluación del simulado SERNAGEOMIN, ronda 1, «Proyecto Minero Arqueros»

Juez: Claude, con evaluación independiente. Referencia: `real/SERNAGEOMIN_r1_filas.jsonl` (R1..R71, ORD. 3276/2020). Salida evaluada: `oficio_simulado.jsonl` (C1..C63) y, en bruto, `sim/verificado.jsonl` (364 observaciones).

Criterio de grado: **completa** = mismo problema de fondo y misma solicitud esencial, aunque falte un detalle accesorio; **parcial** = mismo componente y problema relacionado, o falta una parte sustantiva; **no** = no detectado. Aparte se informa un **criterio estricto**, en el que una R es completa solo si se piden todos sus subpedidos literales.

## Métricas

| Métrica | Consolidado | Estricto (consolidado) | Bruto |
|---|---|---|---|
| Completas | 29 | 16 | 30 |
| Parciales | 25 | 38 | 24 |
| No | 17 | 17 | 17 |
| Cobertura ponderada | 58.45 % | 49.3 % | 59.15 % |

- n_real = 71; n_sim = 63.
- Precisión útil = (acierto_r1 25 + anticipa_posterior 0 + valida_no_levantada 26) / 63 = **80.95 %**. Además hay 5 fuera_de_competencia y 7 dudosas.
- Cobertura de las R sobre PAS (30 R: R35 y R37–R65): 11 completas, 11 parciales y 8 no, = **55.0 %**.
- Aporte de figuras: **0 R**. Siete observaciones en bruto citan `fig_*.txt` (huso UTM, diagrama de Piper, captación P-3, canal del Stock Pile, piscina del Portal Sur, IPLO-01, datum de cuencas), pero ninguna corresponde a una R real.

### Cobertura por tema

| Tema | n | Completas | Parciales | No | Cobertura | Estricta |
|---|---|---|---|---|---|---|
| Descripción del proyecto | 2 | 0 | 0 | 2 | 0.0 % | 0.0 % |
| Área de influencia (geología/riesgos) | 2 | 2 | 0 | 0 | 100.0 % | 50.0 % |
| LB geología y geomorfología (cartografía y escala) | 8 | 5 | 1 | 2 | 68.75 % | 68.75 % |
| LB riesgos geológicos y remociones en masa | 18 | 9 | 8 | 1 | 72.22 % | 61.11 % |
| LB hidrogeología | 4 | 0 | 3 | 1 | 37.5 % | 37.5 % |
| Normativa aplicable | 2 | 0 | 0 | 2 | 0.0 % | 0.0 % |
| PAS 135 depósito de relaves | 18 | 6 | 5 | 7 | 47.22 % | 38.89 % |
| PAS 136 botaderos y stock pile | 8 | 3 | 5 | 0 | 68.75 % | 56.25 % |
| PAS 137 plan de cierre | 3 | 2 | 1 | 0 | 83.33 % | 66.67 % |
| Plan de contingencias y emergencias | 6 | 2 | 2 | 2 | 50.0 % | 41.67 % |

## Mapeo de las R reales

| R | Nº oficio | Consolidado | C | Bruto | ids en bruto | Estricto | Justificación |
|---|---|---|---|---|---|---|---|
| R1 | 1 | no | — | no | — | no | Registro de capacitaciones y obras cubiertas: ninguna observación lo pide. |
| R2 | 2 | no | — | no | — | no | Nivel freático «a metros» del Cuadro 2.4.1 del cap. 2: no detectado. |
| R3 | AI-1 | completa | C4 | completa | G_descripcion_3-4, G_descripcion_3-5, G_linea_base_4-16 | parcial | C4a/b objeta que el AI de geología se limite a la mina y que la de riesgos se limite a las obras, y pide incluir laderas y cuencas aportantes. No pide la subsubcuenca para geomorfología. |
| R4 | AI-2 | completa | C7, C8 | completa | G_linea_base_5-19, G_linea_base_4-14, G_linea_base_5-23 | parcial | C7c pide el origen del MDE (base topográfica) y C7a/b y C8a piden cartografía a escala de proyecto. No fija 1:20.000 y la base topográfica solo se pide para el mapa de pendientes. |
| R5 | LB-geo-1a | completa | C7, C4 | completa | G_linea_base_5-19, G_descripcion_3-4 | completa | C7a: el mapa 1:1.000.000 no basta; pide cartografía geológica a escala de proyecto con terreno. C4a: caracterizar para el AI corregida. |
| R6 | LB-geo-1b | parcial | C7 | parcial | G_linea_base_5-19 | parcial | C7a da por hecho que el mapa es 1:1.000.000 y pide reemplazarlo. No pide declarar la escala de ajuste de la Fig. 3.1.6.3. |
| R7 | LB-geo-1c | no | — | no | — | no | Homogeneidad de «área relaves» y «relaves espesados»: no detectado. |
| R8 | LB-geo-1d | completa | C4, C7 | completa | G_descripcion_3-4, G_descripcion_3-5, G_linea_base_4-16, G_linea_base_5-19 | completa | Escala de trabajo (C7) y AI (C4) de geología, geomorfología y riesgos. |
| R9 | LB-geom-2a | completa | C7 | completa | G_linea_base_4-13, G_linea_base_4-16 | completa | C7b: cartografía geomorfológica de detalle con terreno, superpuesta a las obras. |
| R10 | LB-geom-2b | completa | C7 | completa | G_linea_base_4-13 | completa | C7b: diferenciar unidades por origen y dinámica (laderas, fondos de quebrada, depósitos aluviales y coluviales). |
| R11 | LB-geom-2c | completa | C4, C7 | completa | G_descripcion_3-4, G_descripcion_3-5, G_linea_base_4-16, G_linea_base_5-19 | completa | Igual que R8 (fila duplicada en el oficio). |
| R12 | LB-ris-3a | parcial | C8 | parcial | G_linea_base_5-23 | parcial | C8a pide un mapa de susceptibilidad «a escala adecuada», pero no aclarar la escala de análisis de cada peligro. |
| R13 | LB-ris-3b | completa | C4 | completa | G_descripcion_3-5 | completa | C4b: AI de riesgos con zonas de generación, tránsito y alcance de remociones y áreas aguas abajo. |
| R14 | LB-ris-3c | parcial | C8 | parcial | G_linea_base_5-23 | parcial | C8a amplía la evaluación espacial (flujos, deslizamientos, caída de bloques). No pide describir el inventario de tipos de peligro (reptación, coluvios, escombros de falda). |
| R15 | LB-ris-3d | parcial | C8 | parcial | G_linea_base_5-23, G_linea_base_3-13 | parcial | C8a nombra los tipos de proceso, pero no pide analizarlos por separado. G_linea_base_3-13 separa flujos detríticos de crecidas líquidas, no de procesos de ladera. |
| R16 | LB-ris-3e | parcial | C8 | parcial | G_linea_base_5-23, G_impactos_1-5 | parcial | «No basta el evento de marzo de 2015», pero no pide actualizar el catastro con eventos recientes (2017). |
| R17 | LB-ris-3f | completa | C7 | completa | G_linea_base_4-14 | parcial | C7c: origen, fecha y resolución del MDE y cálculo de pendientes de la Fig. 3.1.7.14. No pide la pendiente en grados. |
| R18 | LB-ris-3g-i | completa | C8, C38 | completa | G_linea_base_5-23, G_linea_base_3-13, G_PAS_8-19 | completa | C8a contrasta el mapa de susceptibilidad con el relaveducto, entre otras obras. C38a trata los cruces de quebrada del relaveducto. |
| R19 | LB-ris-3g-ii | completa | C8, C4 | completa | G_linea_base_5-23, G_descripcion_3-5 | parcial | C8a extiende el análisis de flujos y laderas a portales y botaderos del área mina, y C4b a sus cuencas aportantes. No nombra las quebradas Arqueros, San Antonio ni Santa Gracia. |
| R20 | LB-ris-3g-iii | completa | C8, C55 | completa | G_linea_base_5-24, G_PAS_3-7 | parcial | C8b: exposición del acueducto y la LTE a crecidas detríticas de la qda. Marquesa. C55e: atraviesos. Faltan qda. Las Canas y río Elqui. |
| R21 | LB-ris-3g-iv | completa | C56, C8 | completa | G_PAS_7-4, G_linea_base_5-23 | completa | C56a: remociones y flujos en los atraviesos del camino de acceso (y del sector mina). C8a: caminos. |
| R22 | LB-ris-3h | parcial | C8 | parcial | G_linea_base_5-23 | parcial | C8a enumera factores condicionantes, pero no exige una metodología explícita con base bibliográfica y etapas. |
| R23 | LB-ris-3i | completa | C8, C7 | completa | G_linea_base_5-23, G_linea_base_4-13 | completa | C7b: «la revisión bibliográfica... no permite». C8a: estudio propio de susceptibilidad a escala adecuada. |
| R24 | LB-ris-3j | no | — | no | — | no | Las referencias Alfaro et al. 2018 y PRI Elqui 2019 no se citan. |
| R25 | LB-ris-3k | parcial | C8 | parcial | G_linea_base_5-24 | parcial | Solo la qda. Marquesa, apoyada en el evento de 2015 y no en la zonificación de susceptibilidad. Faltan Las Canas, el río Elqui y la escala. |
| R26 | LB-ris-3l | parcial | C8 | parcial | G_linea_base_5-23 | parcial | No identifica que hay obras en zonas de susceptibilidad alta de procesos de ladera. Solo pide un análisis genérico. |
| R27 | LB-ris-3m | no | — | no | — | no | Requisitos cartográficos (leyenda, norte, escala, coordenadas) y leyenda del ráster de pendientes: no detectado. |
| R28 | LB-ris-3n | completa | C8 | completa | G_linea_base_5-23 | parcial | C8a: mapa de generación, tránsito y depósito de flujos y deslizamientos, contrastado con las obras. Es de susceptibilidad y no de peligro, y no fija 1:20.000. |
| R29 | LB-ris-3o | parcial | C8 | parcial | G_linea_base_5-23, G_impactos_1-5 | parcial | Actualizar las conclusiones del 3.1.8: implícito en C8; C8c solo pide revisar el descarte del cap. 4. |
| R30 | LB-ris-3p | completa | C8, C4 | completa | G_linea_base_5-23, G_descripcion_3-5 | completa | C8a: identificar las obras expuestas y las medidas derivadas. C4b: incorporar los resultados al diseño y a las contingencias. |
| R31 | LB-hidro-4a | parcial | C21 | parcial | G_descripcion_2-10, G_impactos_1-6, G_descripcion_3-12 | parcial | En bruto se detecta que falta el «Anexo 4.9» citado en el cap. 4 (agua interceptada), no los anexos 4.9 y 4.10 de modelos conceptuales del cap. 3.1.11. Al consolidar se suavizó a «sin prejuzgar la existencia». |
| R32 | LB-hidro-4b | parcial | C11, C5 | parcial | G_linea_base_5-8, G_descripcion_3-8 | parcial | Caracterización de la UH-1 y cartografía hidrogeológica del AI. No pide un mapa de distribución de UH. |
| R33 | LB-hidro-4c | no | — | no | — | no | Descripciones litológicas ilegibles de los pozos: no detectado (C13 pide habilitaciones, no litología). |
| R34 | LB-hidro-4d | parcial | C12 | parcial | G_linea_base_5-13 | parcial | C12c: correspondencia entre unidades geológicas (B5) e hidrogeológicas del área mina. Falta la correlación mina-relaves. |
| R35 | NORM-1 | no | — | no | — | no | D.S. 248/2007 en el cap. 10: no detectado. |
| R36 | NORM-2 | no | — | no | — | no | D.S. 132/2002 y D.S. 72/1985: no detectado. |
| R37 | PASM-1a | completa | C31 | completa | GPAS-2, G_PAS_1-4 | completa | Revancha operacional de 1 m frente a 5 m. |
| R38 | PASM-1b | no | — | no | — | no | Sistemas de detección de fugas del relaveducto y del acueducto de recirculación: no detectado (C26d trata el seguimiento tras un derrame). |
| R39 | PASM-1c | parcial | C11, C13 | parcial | G_linea_base_5-7, G_PAS_1-11, G_linea_base_5-17 | parcial | C11d: inconsistencias de coordenadas de vertientes (no de nombres VE-A/VE-1). C13b: variabilidad estacional de los caudales de vertientes. Falta el título del Cuadro 2.5.4.2. |
| R40 | PASM-1d | no | — | no | — | no | Afirmación de que las vertientes no generan cauces superficiales: no detectado. |
| R41 | PASM-1e | completa | C29 | completa | GPAS-1, G_PAS_1-3 | parcial | C29a: 19.109.463 m³ a 17 años frente a 18,5 Mm³ de diseño; recalcular la holgura ante contingencias. No pide explicar el escenario de contingencia considerado. |
| R42 | PASM-1f | no | — | no | — | no | Ley del mineral y ley residual del relave: no detectado. |
| R43 | PASM-1g | no | — | no | — | no | Plano regulador, distancia depósito-planta, resolución de la Fig. 2.5.3.3 y áreas protegidas: no detectado. |
| R44 | PASM-1h | no | — | no | — | no | Fecha estimada de cierre del depósito en el cronograma: no detectado. |
| R45 | PASM-1i | no | — | no | — | no | Período de cierre dentro de la vida útil: no detectado. |
| R46 | PASM-1j | parcial | C8, C9, C47 | parcial | G_linea_base_5-23, G_linea_base_5-22, G_PAS_8-6 | parcial | Peligros geológicos (remociones, sísmico) tratados en otros capítulos. Falta lo esencial del ii): origen, geoquímica y drenaje ácido del empréstito. |
| R47 | PASM-1k | no | — | no | — | no | Cobertura orgánica y vegetal en los antecedentes geotécnicos: no detectado (C32c, retiro del estrato H-1, es otro problema). |
| R48 | PASM-1l | completa | C34, C22, C15 | completa | GPAS-3, G_PAS_1-13, G_impactos_1-13, G_linea_base_1-1 | parcial | C22b/C34: modelación de flujo y transporte. C15: hidroquímica de detalle. C34 deja la opción de «justificar el descarte de modelación numérica». |
| R49 | PASM-1m | parcial | C31 | parcial | G_PAS_1-19 | parcial | C31b: primera etapa sin vertedero de emergencia. No pide incluirlo en el diagrama de flujo ni un segundo diagrama. |
| R50 | PASM-1n | parcial | C35, C22 | parcial | G_PAS_1-14, G_descripcion_1-16, G_descripcion_1-17 | parcial | Control de las aguas del dren basal e infiltraciones. No pide aclarar si existirán obras de control de infiltraciones ni caracterizarlas. |
| R51 | PASM-1o | completa | C31 | completa | GPAS-2, G_PAS_1-4 | completa | Revancha operacional y final de 1 m y 5 m. |
| R52 | PASM-1p | parcial | C29 | completa | G_PAS_1-3, GPAS-9, G_PAS_1-13, G_impactos_1-13 | parcial | En bruto: balance anual de masa (G_PAS_1-3) e impermeabilización de la cubeta (G_PAS_1-13, G_impactos_1-13). Al consolidar se perdió la impermeabilización y quedó solo la conciliación de tonelajes. |
| R53 | PASM-1q | completa | C37, C26 | completa | GPAS-8, G_PAS_1-21, G_medidas_seguimiento-12, G_medidas_seguimiento-11, G_medidas_seguimiento-13 | parcial | Área afectada, zonas seguras, evacuación, niveles de alerta, notificación y umbrales. Faltan capacitación, simulacros y comunicación con la comunidad. |
| R54 | PASM-1r | completa | C31, C59 | completa | G_PAS_1-19, G_PAS_2-11, G_PAS_5-14 | completa | Seguridad hidráulica del depósito ante crecidas extremas, reboses y remociones sobre canales y vertedero. |
| R55 | PASM-2a | parcial | C41 | parcial | GPAS-15, G_PAS_4-5 | parcial | C41c: identificación invertida de los perfiles E-1 y E-2 entre cuadro y figuras. No detecta la dualidad Stock Pile/Acopio 1 y Botadero Sur/Botadero 1. |
| R56 | PASM-2b | completa | C41 | completa | GPAS-14, G_PAS_4-1 | parcial | Alturas 27/30/40 m inconsistentes; actualizar estabilidad. No pide los ángulos de reposo. |
| R57 | PASM-2c | parcial | C43 | parcial | G_PAS_4-12 | parcial | Cuestiona el uso de Saragoni (1993) y su validez, pero no pide actualizarlo a criterios más recientes. |
| R58 | PASM-2d | parcial | C42 | parcial | G_PAS_4-9, G_PAS_4-8 | parcial | Secciones desfavorables por pendiente y modelo de fundación. No pide la pendiente basal. |
| R59 | PASM-2e | completa | C42 | completa | G_PAS_4-8, G_PAS_4-10 | parcial | C42c/e: discontinuidades desfavorables y fallas en la fundación, en planta y cortes. No pide una figura de ubicación respecto de las fallas para ambas obras. |
| R60 | PASM-2f | parcial | C43, C42 | parcial | G_PAS_4-13, G_PAS_4-7 | parcial | Infiltración y nivel freático en la estabilidad, y granulometrías del material. No se pregunta por la capacidad de drenado por exceso de finos. |
| R61 | PASM-2g | parcial | C37 | parcial | G_PAS_1-21, G_medidas_seguimiento-12 | parcial | Zonas seguras solo para la falla del depósito de relaves, no para la faena ni las obras del PAS 136. |
| R62 | PASM-2h | completa | C41, C42, C60 | completa | GPAS-14, G_PAS_4-1 | completa | Actualizar el informe del PAS 136: implícito en C41a («actualizar geometrías y estabilidad») y C60a. |
| R63 | PASM-3a | completa | C52, C62 | completa | GPAS-22, G_descripcion_3-17, G_medidas_seguimiento-3 | parcial | C52b: estabilidad química del área mina con puntos, parámetros, umbrales y medidas. C62d: umbrales y medidas del CAV-01. No cita las guías de SERNAGEOMIN ni la trazabilidad en faena. |
| R64 | PASM-3b | completa | C52 | completa | G_PAS_8-14 | completa | C52e: Cuadro 2.4.4; acreditar la estabilización antes de sustituir mediciones; límites y niveles de respuesta. |
| R65 | PASM-3c | parcial | C52 | parcial | GPAS-19, G_descripcion_2-13 | parcial | Exige demostrar la estabilidad química antes de terminar el seguimiento, no garantizarla al momento del cierre. |
| R66 | CONT-1 | no | — | no | — | no | Riesgo «rotura de equipos de procesos» sin medidas: no detectado. |
| R67 | CONT-2 | no | — | no | — | no | Inconsistencia del Cuadro 8.3.4.3 (componente agua): no detectado. |
| R68 | CONT-3 | parcial | C26 | parcial | G_medidas_seguimiento-10 | parcial | Mismo Cuadro 8.3.4.8, pero pide umbrales meteorológicos y no detecta la incoherencia de aluviones por viento y marejadas. |
| R69 | CONT-4a | completa | C26 | completa | G_medidas_seguimiento-16 | parcial | En bruto: «incluir expresamente a SERNAGEOMIN de la Región de Coquimbo». C26e lo traduce a coordinación y plazos con SERNAGEOMIN. |
| R70 | CONT-4b | parcial | C26, C37 | parcial | G_medidas_seguimiento-16, G_PAS_1-21 | parcial | Canales y plazos de notificación a SERNAGEOMIN. No por cada uno de los tres niveles de emergencia ni con el contenido del informe. |
| R71 | CONT-5 | completa | C4, C8, C26 | completa | G_descripcion_3-5, G_linea_base_5-23, G_medidas_seguimiento-10 | completa | Incorporar los peligros geológicos identificados a las contingencias y medidas. |

## Clasificación de las C simuladas

acierto_r1 25 · anticipa_posterior 0 · valida_no_levantada 26 · fuera_de_competencia 5 · dudosa 7

| C | Tema | Clase | R | Nota / evidencia verificada en eia/ |
|---|---|---|---|---|
| C1 | Alcance de la modificación de la RCA N° 25/2016 | valida_no_levantada | — | Alcance de la modificación de la RCA 25/2016 y Botadero N°2 (R.E. 138/2018 en PSAD56, 40.000 m³ verificados). Botaderos y labores son de SERNAGEOMIN; la parte de art. 11 ter es del SEA. **Verificado:** 419_Cap_1_DDP_bid.txt l.5243 «de 40.000 m3»; Anexo_1_3_RE_138_2018 «Coordenada UTM (PSAD 56)» |
| C2 | Balance de estériles y relleno de labores | valida_no_levantada | — | Balance de estériles; 22 frente a 18 sectores de explotación (verificado: «22 sectores», Cap. 1). **Verificado:** 419_Cap_1_DDP_bid.txt l.4908 «22 sectores, los cuales están asociados a niveles subterráneos» |
| C3 | Circuito de drenaje y recirculación de la mina | valida_no_levantada | — | Drenaje de mina y piscina de decantación: hidrogeología vinculada a labores. El inciso c (fuente alternativa) es de la DGA. |
| C4 | Alcance espacial de geología, geomorfología y riesgos | acierto_r1 | R3, R8, R11, R13, R19, R30, R71 |  |
| C5 | Delimitación hidrogeológica y receptores de mina y relaves | valida_no_levantada | — | AI hidrogeológica de mina y relaves con receptores (vertientes VE-G, VE-H y VE-10). Toca a R40 solo de forma tangencial. |
| C6 | Cuencas aportantes y calidad de aguas superficiales | fuera_de_competencia | — | AI hidrológica y calidad de aguas superficiales: DGA/SEA. |
| C7 | Cartografía geológica y geomorfológica de las obras | acierto_r1 | R4, R5, R6, R8, R9, R10, R11, R17, R23 |  |
| C8 | Susceptibilidad a remociones en masa y exposición de obras | acierto_r1 | R4, R12, R14, R15, R16, R18, R19, R20, R21, R22, R23, R25, R26, R28, R29, R30, R46, R71 |  |
| C9 | Caracterización de la amenaza sísmica | acierto_r1 | R46 | Peligro sísmico. Error de GSHAP verificado: 3,378 m/s² informado como 38,5 % g (equivale a 34,4 % g). **Verificado:** Cap_3_1_8 l.328-329 «3.378 m/s 2 (38.5% g)» (3,378/9,81 = 34,4 % g) |
| C10 | Hidrología de diseño y variabilidad de precipitaciones | dudosa | — | Hidrología y estadística pluviométrica: principalmente DGA. Solo a) y d) se ligan a la seguridad del depósito. |
| C11 | Unidades hidrogeológicas del depósito de relaves y límites de flujo | acierto_r1 | R32, R39 | VE-D y VE-G con coordenadas idénticas y cotas distintas (verificado, Cuadro 3.1.11.2). **Verificado:** Cap_3_1_11 l.430/433: VE-D y VE-G en 6.700.578 / 319.851 con cotas 1.275 y 1.232 |
| C12 | Unidades, estructuras y conductividades de la mina | acierto_r1 | R34 | Conductividad de B1 <1E-07 cm/s (verificado). **Verificado:** Cap_3_1_11 l.1496 «conductividades hidráulicas menores a 1E-07 [cm/s]» |
| C13 | Representatividad de niveles piezométricos y tramos habilitados | acierto_r1 | R39 |  |
| C14 | Modelo conceptual y balance de la cuenca de mina | valida_no_levantada | — | Balance cerrado con un drenaje de Tugal de 1,4 l/s que el ICASS reconoce desconocer (verificado). **Verificado:** Cap_3_1_11 l.1944 «drenaje de mina Tugal (QT = 1,4 l/s)»; PAS136 l.12139 «estos datos se desconocen» |
| C15 | Caracterización hidroquímica basal de mina y relaves | acierto_r1 | R48 |  |
| C16 | Calidad y representatividad de los datos hidroquímicos | valida_no_levantada | — | Calidad de datos hidroquímicos y rangos de referencia para el seguimiento de mina y relaves. Competencia compartida. |
| C17 | Caracterización de calidad de aguas superficiales | fuera_de_competencia | — | Calidad de aguas superficiales del río Elqui: DGA/SMA. El dato de pH 8,8 frente a 8,38 está verificado. **Verificado:** Cap_3_1_12 l.678 «P2 8,8»; certificado l.1282-1283 «517 µS/cm», «pH 8,38» |
| C18 | Línea de base de vibraciones en estructuras mineras | valida_no_levantada | — | Vibraciones: competencia declarada. Criterios FTA en el cap. 3.1.3 y el Anexo 4.6 (verificado). **Verificado:** Cap_3_1_3 l.149 «FTA-VA—90-1003-06»; Anx_4_6 l.130 «(FTA, 2006)» |
| C19 | Metodología y calificación de impactos | dudosa | — | Metodología de significancia: SEA. Solo b) (IGEO-01, geomorfología) es de la competencia. |
| C20 | Subsidencia y alteración de estabilidad superficial | valida_no_levantada | — | Subsidencia diferida hasta «previo a las obras de cierre» (verificado, Cap. 1). **Verificado:** 419_Cap_1_DDP_bid.txt l.17253 «verificación de áreas susceptibles a subsidencia» (previo al cierre) |
| C21 | Predicción de caudales interceptados por la mina (IHGO-01) | acierto_r1 | R31 | Parcial respecto de R31; en bruto se pedía presentar el anexo ausente. |
| C22 | Predicción de calidad de aguas por infiltraciones de relaves (ICBO-01) | acierto_r1 | R48, R50 |  |
| C23 | Impactos de botaderos, acopios y manejo de escorrentía | valida_no_levantada | — | Lixiviados de botaderos y stock pile (estabilidad química). |
| C24 | Impactos de vibraciones sobre obras y macizo rocoso | valida_no_levantada | — | Vibraciones sobre estructuras mineras. |
| C25 | Fundamento del descarte de efectos significativos sobre aguas | dudosa | — | Art. 6 RSEIA g) y c): SEA/DGA. c) representatividad de muestras de relave: sí es de la competencia. |
| C26 | Umbrales de contingencias y respuesta ante eventos naturales | acierto_r1 | R53, R68, R69, R70, R71 | La referencia a la SMA de la «Región de Atacama» en 8.4.1 y la ausencia de SERNAGEOMIN en los contactos están verificadas. **Verificado:** Cap_8 l.1251 «Superintendencia de Medio Ambiente de la Región de Atacama»; SERNAGEOMIN ausente del capítulo 8 |
| C27 | Contingencias aplicables a instalaciones remanentes | valida_no_levantada | — | Contingencias de instalaciones remanentes en el postcierre. |
| C28 | Respecto del PAS del artículo 125 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | fuera_de_competencia | — | PAS 125 (Código Sanitario, autoridad sanitaria). |
| C29 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R41, R52 | 29.810.762 t / 19.109.463 m³ frente a 28,8 Mt (verificado). **Verificado:** Anx_10_3 l.5241 «29.810.762 ... 19.109.463»; l.2324 «28,8 Mt» |
| C30 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Empréstito: 253.122 frente a 523.122 m³ (verificado). **Verificado:** Anx_10_3 l.2867 «253.122»; l.4872 «523.122 m3» |
| C31 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R37, R49, R51, R54 | Revancha de 1 m frente a 5 m (verificado). **Verificado:** Anx_10_3 l.5257 «revancha operacional mínima de 1 m»; l.24640 «revancha mínima operacional de 5 m» |
| C32 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Diseño sísmico y estabilidad del muro. |
| C33 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Piscina de emergencia: 1.470 m³ frente a 4.850 m³ (verificado). **Verificado:** Anx_10_3 l.4269 «capacidad será de 1.470 m3»; l.33079 «Capacidad :4.850 m3» |
| C34 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R48 |  |
| C35 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R50 |  |
| C36 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Drenaje salino de potencial medio-alto, Apéndice M (verificado). **Verificado:** Anx_10_3 l.29870 «potencial medio-alto de generación de drenaje minero salino» |
| C37 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R53, R61, R70 | Volumen liberado: 424.710 frente a 421.710 m³ (verificado). **Verificado:** Anx_10_3 l.32616 «424.710 m³»; l.32927 «421.710 m³» |
| C38 | Respecto del PAS del artículo 135 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R18 | Además anticipa la ronda 2 (obras de arte del relaveducto). |
| C39 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Áreas de 500 m² y 1.090 m² de manejo de mineral (verificado). **Verificado:** 419_Cap_1 l.14458 «aproximadamente 500 m2»; l.2472 «Área de manejo emergencia 1.090» |
| C40 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | FS pseudoestático 1,13 del Botadero N°2 frente a un criterio ≥1,2 en la R.E. 138/2018, declarado «cumple» (verificado). **Verificado:** RE_138_2018 l.379 «pseudo-estática ... mayor o igual a 1,2»; l.390 «P2 ... 1.13 ... Cumple» |
| C41 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R55, R56, R62 | Alturas de 27/30/40 m (verificado). **Verificado:** PAS136 l.640 «Altura máxima 27 metros»; l.1258 «30 m / 40 m»; l.3967 «altura máxima de 40 m» |
| C42 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R58, R59, R60, R62 |  |
| C43 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R57, R60 | Saragoni (1993), Kh = 0,104 (verificado). **Verificado:** PAS136 l.16491 «Saragoni (1993)»; l.16516 «Kh= 0.104» |
| C44 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | pH 9,26 frente a 6,5–8,5 en lixiviados del mineral (verificado). **Verificado:** PAS136 l.2833 «pH 7,5 9,26 9,26 6,5 - 8,5» |
| C45 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Aguas de contacto e infiltraciones de las acumulaciones. |
| C46 | Respecto del PAS del artículo 136 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | dudosa | — | Dispersión eólica de finos: calidad del aire (SEREMI/SMA) con un componente de estabilidad física. |
| C47 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Alcance del plan de cierre y área de influencia de estabilidad. |
| C48 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Estudio de subsidencia y geomecánica de pilares y caserones. |
| C49 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Cierre de portales y drenajes postcierre. |
| C50 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Configuración final de los depósitos remanentes. |
| C51 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Obras de drenaje en el postcierre. |
| C52 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | acierto_r1 | R63, R64, R65 | Plazo fijo de 3 años de mantención (verificado, Anexo 10.5). **Verificado:** Anx_10_5_PAS137 l.2266-2308: «3 años» de mantención (mina, relaves) |
| C53 | Respecto del PAS del artículo 137 del D.S. N° 40/2012 del Ministerio del Medio Ambiente, los antecedentes debe | valida_no_levantada | — | Cierre del relaveducto y del acueducto remanente. |
| C54 | Respecto del PAS del artículo 155 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | dudosa | — | PAS 155 (DGA). Solo c) (sismo en canal y vertedero) es de la competencia. |
| C55 | Respecto del PAS del artículo 156 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | acierto_r1 | R20 |  |
| C56 | Respecto del PAS del artículo 156 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | acierto_r1 | R21 |  |
| C57 | Respecto del PAS del artículo 157 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | fuera_de_competencia | — | Hidráulica de los canales del depósito (PAS 157, DGA). Manning 0,40 frente a 0,040 (verificado). **Verificado:** Anx_10_13_4 l.1007/1010 «0,40» (S1.9, S1.10) |
| C58 | Respecto del PAS del artículo 157 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | dudosa | — | Geotecnia y erosión de canales (PAS 157). Competencia compartida. |
| C59 | Respecto del PAS del artículo 157 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | acierto_r1 | R54 |  |
| C60 | Respecto del PAS del artículo 157 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | fuera_de_competencia | — | Hidráulica de los canales del Botadero Sur (PAS 157, DGA). 0,31 frente a 0,031 m³/s (verificado). **Verificado:** Anx_10_13_1 l.951 «Tramo N1.1 0,31»; l.518 ABS-3 «0,031» |
| C61 | Respecto del PAS del artículo 157 del D.S. N° 40/2012 del Ministerio del Medio Ambiente y, exclusivamente, en  | dudosa | — | Transporte de sedimentos (DGA). Solo e) (contingencias del Botadero Sur) es de la competencia. |
| C62 | Red de control y parámetros de los compromisos CAV-01 y CAV-02 | acierto_r1 | R63 |  |
| C63 | Verificación de caudales drenados y balance operacional | valida_no_levantada | — | Caudales de agua alumbrada en labores frente a la predicción de 2 a 9 l/s. |

Verificación en `eia/`: revisé directamente en el EIA la evidencia de 24 observaciones simuladas (C1, C2, C9, C11, C12, C14, C17, C18, C20, C26, C29, C30, C31, C33, C36, C37, C39, C40, C41, C43, C44, C52, C57, C60). Todas se sostienen. Además, `verificacion.json` informa 862/862 citas literales.

## Observaciones sobre las filas

- R8 y R11 son textualmente idénticas (LB-geo-1d y LB-geom-2c); el oficio repite la solicitud.
- R39 agrupa tres subpedidos (nombres VE-A/VE-1, título del Cuadro 2.5.4.2, periodo de muestreo); R43 agrupa cuatro; R46 agrupa dos (peligros geológicos y empréstito); R53 agrupa seis; R38 agrupa tres.
- El oficio numera el último ítem de 3.g como «i)» cuando debía ser «iv)» (camino de acceso borde); la fila R21 lo recoge bien.
- R2 de la ronda 2 reitera sobre todo escala 1:20.000 y separación por tipo de remoción (R5, R9, R15, R22); sus ítems nuevos (geomembrana sobre drenes, Cuadro 2.7.1.3, plano «en pasta», Fig. 2.7.4) no fueron anticipados.

## Conclusiones

### Qué detecta bien
- **Geología, geomorfología y remociones en masa (R3–R30).** Ve el problema de fondo: cartografía a escala regional (1:1.000.000), área de influencia limitada a la huella de las obras y un análisis de remociones apoyado solo en el evento de 2015 en la quebrada Marquesa. C4, C7 y C8 cubren 25 de las 28 R del bloque: 16 completas y 9 parciales. Lo que se pierde son las particularidades: escala numérica 1:20.000, pendiente en grados, catastro con 2017, referencias Alfaro 2018 y PRI 2019, análisis separado de ladera y flujos, y quebradas Las Canas y río Elqui. Por eso el criterio estricto baja.
- **PAS 135, 136 y 137, en lo cuantitativo.** Detecta las inconsistencias numéricas: revancha de 1 m frente a 5 m (R37, R51), volumen a 17 años (R41), alturas del Botadero Sur y del Stock Pile (R56), coeficiente sísmico de Saragoni 1993 (R57), fundación y discontinuidades (R59), y el plan de monitoreo del muro y la estabilidad química en el cierre (R63, R64).
- **Calidad de la evidencia.** De las 24 observaciones contrastadas en `eia/`, ninguna es falsa. Muchas de las válidas no levantadas son hallazgos que SERNAGEOMIN pudo haber hecho: FS 1,13 < 1,2 del Botadero N°2 en la R.E. 138/2018, 253.122 frente a 523.122 m³ de empréstito, piscina de 1.470 frente a 4.850 m³, pH 9,26 en lixiviados del mineral, VE-D y VE-G con coordenadas idénticas, el error de GSHAP y subsidencia diferida al cierre.

### Qué se le escapa y por qué
- **Las observaciones «de forma» o administrativas** (17 R en «no»): registro de capacitaciones (R1), nivel freático «a metros» (R2), homogeneidad de términos (R7), leyendas de mapas (R27), D.S. 248 y D.S. 132/72 en el cap. 10 (R35, R36), ley de mineral (R42), plano regulador y distancia a la planta (R43), fechas de cierre y vida útil con cierre (R44, R45), cobertura vegetal (R47), riesgos no tratados y tablas incoherentes del cap. 8 (R66, R67), y la detección de fugas del relaveducto (R38). El revisor busca inconsistencias técnicas profundas y casi nunca pide «incluir X en la tabla Y». El capítulo 10 de normativa y el «checklist» de la Guía PAS 135 del SEA no se recorren. **El sistema no tiene un pase de cumplimiento formal** contra los contenidos mínimos de la guía de cada PAS ni contra la normativa sectorial de SERNAGEOMIN.
- **Hidrogeología de la línea de base, en lo documental:** anexos 4.9 y 4.10 ausentes (R31), mapa de UH (R32), litologías ilegibles (R33) y nombres de vertientes (R39). Las detecta solo de forma parcial. El revisor sí notó un «Anexo 4.9» ausente, pero el del cap. 4, no el del cap. 3.1.11.
- **Peticiones genéricas propias del estilo de SERNAGEOMIN:** citar su monografía de peligros (R24), usar sus guías de estabilidad química (R63) y garantizar la estabilidad química al cierre (R65). El perfil del organismo no las fija como patrones.

### ¿La consolidación perdió aciertos?
Pocos, pero los hubo. **R52** era completa en bruto, porque G_PAS_1-13 y G_impactos_1-13 pedían justificar la impermeabilización de la cubeta, y quedó parcial al fusionarse en C34 y C22. En **R31** el consolidador suavizó la petición de presentar el anexo ausente a «sin prejuzgar la existencia», justo el punto que el real pide sin rodeos. En **R69** y **R41** la fórmula literal en bruto («incluir expresamente a SERNAGEOMIN», «precisar la capacidad de contingencia») se diluyó, y eso solo pesa con el criterio estricto. La cobertura ponderada en bruto es 59,15 %, contra 58,45 % consolidada. Además, las 34 observaciones en bruto descartadas no contenían aciertos.

### Precisión y competencia
La precisión útil es 80,95 %. El ruido viene de observaciones hidráulicas e hidrológicas propias de la DGA, como los PAS 155 y 157, la calidad de aguas superficiales y el PAS 125 (C6, C17, C28, C57, C60), y de algunas mixtas (C10, C19, C25, C46, C54, C58, C61). Es un oficio de 63 observaciones extensas frente a 71 filas reales mucho más breves. En volumen supera con creces al real y sería difícil de digerir para el titular.

### Recomendaciones
1. Añadir un **revisor de forma y cumplimiento**: cap. 10 frente a la normativa sectorial minera (D.S. 248, D.S. 132/72, Ley 20.551), contenidos mínimos de la Guía PAS 135, 136 y 137 del SEA, cap. 8 (tabla de contactos, niveles de emergencia, coherencia de riesgos con medidas) y cronogramas de cierre.
2. Fijar en el perfil de SERNAGEOMIN sus **patrones recurrentes**: escala 1:20.000 explícita, mapas de peligro separados por tipo de proceso, catastro actualizado, referencias a sus propias monografías y guías, y que la estabilidad química se garantice al cierre.
3. En la consolidación, **no suavizar las omisiones documentales**: si un anexo citado no está, pedirlo. Y no fusionar subpedidos distintos (impermeabilización frente a modelación) en una sola letra.
4. **Filtrar por competencia** antes de consolidar: dejar fuera la hidráulica de canales (PAS 157 y 155), la calidad de aguas superficiales y el PAS 125, o reducirlos a su efecto en la estabilidad de las obras mineras.
5. **Acortar**: el real usa frases de una o dos líneas. Un oficio de 63 observaciones con incisos a–e encarece la lectura y no mejora la cobertura.
