# Evaluación: simulación del pronunciamiento de SERNAGEOMIN, ronda 1 — EIA «Continuidad Operacional Mina Alcaparrosa»

Verdad de referencia: ORD. N°3500 (22-06-2017), dividido en 46 filas (R1..R46). En la ronda 2 (ORD. N°6753) hay una sola observación: reitera las referencias bibliográficas (obs. 22 iii del ICSARA, que equivale a R33).

Criterio de juicio: **completa** = mismo problema y misma solicitud; **parcial** = mismo componente y problema relacionado, con otro foco o menos precisión; **no** = sin coincidencia. Las coincidencias débiles se marcaron como parciales o como no.

## 1. Métricas principales

| Métrica | Consolidado (C1..C39) | Bruto (105 obs.) |
|---|---|---|
| R completas | 13 | 13 |
| R parciales | 17 | 18 |
| R no detectadas | 16 | 15 |
| **Cobertura ponderada de R1** (C + 0,5·P)/46 | **46,7 %** | **47,8 %** |
| Cobertura ponderada sin R17-R30 (sección 3.9, que no venía en `eia/`) | 62,5 % (13 C, 14 P, 5 no; n=32) | 64,1 % (13 C, 15 P, 4 no) |

| Consolidado | n | % |
|---|---|---|
| acierto_r1 | 17 | 43,6 % |
| anticipa_r2 | 0 | 0,0 % |
| valida_no_levantada | 20 | 51,3 % |
| fuera_de_competencia | 1 | 2,6 % |
| dudosa | 1 | 2,6 % |
| **Total** | **39** | 100 % |

- **Precisión útil** = (acierto_r1 + anticipa_r2 + valida_no_levantada)/39 = (17 + 0 + 20)/39 = **94,9 %**.
- De los 17 aciertos, 11 cubren al menos una R de forma completa; los otros 6 (C4, C11, C13, C14, C19 y C30) solo coinciden parcialmente.
- Se verificó la evidencia en `eia/` para 25 observaciones del consolidado, todas las valida_no_levantada y las dudosas incluidas.
- anticipa_r2 = 0: la ronda 2 solo reitera R33 (referencias bibliográficas e informes citados), que ni el consolidado ni el bruto pidieron.
- Volumen: el simulado tiene 39 observaciones y el oficio real 46 filas, pero la distribución es muy distinta. En el real, 34 de 46 filas (74 %) son de hidrogeología e hidroquímica; en el simulado, 7 de 39 (18 %: C7, C12, C13, C14, C26, C32 y C38), más algo en C20 y C21.

## 2. Tabla R × (consolidado, bruto)

| R | N° oficio | Resumen | Consolidado | Bruto | Justificación |
|---|---|---|---|---|---|
| R1 | 1a | Aclarar ubicación de pozos 1,2,3,4,5,6,7,9,10,11 y 13 | —  | —  | Nadie pide ubicar los pozos que faltan en la numeración (1–7, 9–11 y 13); el simulado solo usa los pozos 8, 12 y 14. |
| R2 | 1b | Enviar toda la información hidrogeológica de pozos en área de influencia directa e indirecta | P C12 | P G2-11, G2-7 | Pide series completas y perfiles constructivos de los pozos del aluvio, pero no toda la información de todos los pozos del área de influencia. |
| R3 | 2 | Aclarar si depósitos no consolidados de la quebrada son acuífero secundario y su relación | —  | —  | Nadie plantea si los depósitos no consolidados de la quebrada forman un acuífero secundario ni cómo se relacionan con el acuífero principal. |
| R4 | 3 | Aclarar escurrimiento de agua subterránea a través de la roca, dirección, gradiente y características | **C** C12, C13 | **C** G2-7, G2-8 | Pide piezometría, K, T y S y direcciones de flujo en la roca. C13 cuestiona la misma frase «importancia menor». |
| R5 | 4 | Describir con mayor profundidad las pruebas de bombeo realizadas y recopiladas | P C12 | P G2-11, G2-7 | Pide la interpretación de las pruebas de bombeo y S justificado. No pide el número de pruebas, el método ni los pozos de observación. |
| R6 | 5 | Indicar posición específica del sector de la prueba de bombeo DICTUC 2010 | —  | —  | Nunca se menciona la prueba DICTUC (2010) ni su ubicación. |
| R7 | 6 | Entregar más información sobre estructuras que transportan agua, en figura con orientación, manteo, abertura y relleno | P C12, C8 | P G2-7, G2-2 | Pide secciones con fallas y familias de discontinuidades, pero no las estructuras conductoras con orientación, manteo, abertura y relleno. |
| R8 | 7a | Entregar argumentos técnicos o bibliográficos para permeabilidades 10-7 y 3x10^3 m/d | **C** C12 | **C** G2-7, G5-6 | Cuestiona los valores de 10^-7 y 3x10^3 m/d y pide K justificada con ensayos (G5-6: «sin respaldo en ensayos»). |
| R9 | 7b | Aclarar en plano y perfiles los sectores acotados de circulación de aguas en zonas de falla | P C12 | P G2-7 | Pide secciones hidrogeológicas con fallas y piezometría en zonas de falla. No pide ubicar en plano los «sectores acotados». |
| R10 | 7c | Entregar antecedentes técnicos de sondajes y métodos de permeabilidad en fracturas | P C12 | P G2-7, G5-6 | Cuestiona el valor 3x10^3 m/d (sobre todo como posible errata) y pide ensayos en roca. No pide los antecedentes de los sondajes de la GE 200. |
| R11 | 8a | Entregar antecedentes técnicos que asocian agua de niveles superiores con agua de sondajes | P C32 | P G2-9, G5-6 | Cuestiona la eficacia del sellado de sondajes y pide representar los sondajes como fuente. No pide justificar por qué se atribuye a los sondajes el agua de los niveles superiores. |
| R12 | 8b | Entregar antecedentes técnicos y referencia Xterrae (2016) del valor de recarga 0,05 l/s | —  | P G2-9 | G2-9 nota que la recarga de 0,05 L/s no figura en el balance y no se justifica. C32 omitió esa frase. Nadie pide el informe Xterrae (2016). |
| R13 | 9 | Aclarar dirección y sentido del flujo regional profundo en perfil y planta | P C12 | P G2-7, G2-9 | Pide un mapa piezométrico con direcciones de flujo y justificar «≤1,8 L/s». No pide la dirección del flujo regional profundo en perfil y en planta. |
| R14 | 10a | Entregar argumentos técnicos para los caudales de recarga y descarga del balance hídrico | **C** C32 | **C** G2-9 | Señala que no se justifican los límites ≥7,9 y ≤1,8 L/s y pide rehacer el balance. |
| R15 | 10b | Considerar agua de recarga por sondajes en el balance hídrico | P C32 | P G2-9, G5-6 | Detecta que el balance (9,7 L/s) no cuadra con ≈15 L/s, que incluyen ≈5 L/s usados en galerías. No plantea contar como recarga el agua de perforación. |
| R16 | 11 | Caracterización hidrogeológica incompleta: plano unidades hidrogeológicas e isopiezas | **C** C12 | **C** G2-7 | Califica de incompleta la caracterización y pide el mapa piezométrico con direcciones de flujo, comprometido y no presentado. No pide el plano de unidades. |
| R17 | II-1 | Entregar antecedentes de falta de medición carbonatos y balance iónico de muestras con bicarbonato/carbonato | —  | —  | Está en la sección 3.9, que no venía en eia/. |
| R18 | II-2 | Agregar nomenclatura de cota a todas las muestras N | —  | —  | Está en la sección 3.9 (Tabla 3.9-2), que no se entregó. |
| R19 | II-3 | Incluir análisis isotópicos realizados en algunas muestras | P C14 | P G2-12, G5-7 | C14 nota que se declaran análisis químicos e isotópicos y no se entregan resultados. La Tabla 3.9-3 no estaba disponible. |
| R20 | II-4 | Aclarar inconsistencia escala vertical Cu (0-2 vs 10-100 mg/l) | —  | —  | Está en la sección 3.9 (Figura 3.9-14), que no se entregó. |
| R21 | II-5 | Aclarar correlación entre parámetros químicos y hitos del proyecto | —  | —  | Está en la sección 3.9 (WB1/WB2 frente a hitos), que no se entregó. |
| R22 | II-6a | Aclarar argumentos técnicos de distintas escalas en diagramas Stiff | —  | —  | Está en la sección 3.9 (diagramas de Stiff), que no se entregó. |
| R23 | II-6b | Incluir diagramas Stiff normalizados con misma escala horizontal | —  | —  | Está en la sección 3.9 (diagramas de Stiff), que no se entregó. |
| R24 | II-7a | Incluir límites del diagrama Piper para clasificar aguas | —  | —  | Está en la sección 3.9 (diagrama de Piper), que no se entregó. |
| R25 | II-7b | Entregar antecedentes y valores de la muestra Agua excedente | —  | —  | Trata de la muestra «Agua excedente» del diagrama de Piper (3.9). C14 pide la calidad del agua de mina en general, una coincidencia demasiado débil. |
| R26 | II-8a | Incluir cotas de muestras y antecedentes de desviación de la LAMM | —  | —  | Está en la sección 3.9 (δ18O/δ2H frente a la LAMM), que no se entregó. |
| R27 | II-8b | Confeccionar gráfico que relacione cotas de muestras con δ18O | —  | —  | Está en la sección 3.9, que no se entregó. |
| R28 | II-9 | Incluir columna de total de mediciones y % que superan NCh 409 | —  | —  | Está en la sección 3.9 (NCh 409), que no se entregó. |
| R29 | II-10 | Aclarar inconsistencia origen agua niveles superiores y acuífero aluvial | P C13, C14 | P G2-8, G2-12, G5-7 | Cuestiona la relación entre el agua de mina y el acuífero aluvial («importancia menor» frente al 82 %). No ve la contradicción entre sondajes y acuífero como origen del agua de los niveles superiores, que ya estaba en la sección 3.8.5. |
| R30 | II-11 | Entregar mayores antecedentes de características físico químicas y uso del Agua de Excedente | P C14 | P G2-12 | Pide la calidad del agua de mina y menciona el uso del excedente en humectación y en el proceso. |
| R31 | II-12a | Integrar información hidrogeología acuífero río Copiapó y roca fracturada con hidrogeoquímica en síntesis | P C12, C13, C14 | P G2-7, G2-8, G2-12 | Débil: pide completar la caracterización de la roca, su relación con el acuífero y la química, pero no una síntesis integrada. |
| R32 | II-12b | Entregar antecedentes hidrogeológicos de pozos WB1, WB2 y pozo 14 | P C12 | P G2-11 | Pide perfiles constructivos de los pozos del aluvio, incluido el pozo 14. WB1 y WB2 solo aparecen en la sección 3.9, y el Anexo 3.8-A no se entregó. |
| R33 | II-12c | Enviar informes citados y completar referencias bibliográficas | —  | —  | Se piden anexos (4-D, Apéndice 9-A.1) y archivos del modelo, pero no los informes citados (Xterrae 2016, Montgomery, DICTUC). Es lo único que SERNAGEOMIN reiteró en la ronda 2. |
| R34 | II-13 | Actualizar Evaluación de Impactos y planes de medidas tras observaciones | P C32, C26 | P G5-5, G5-8 | Pide reformular IHGOP1 e IHGCI1 con los antecedentes nuevos. No contiene la cláusula general de actualizar impactos y medidas. |
| R35 | III-1a | Análisis de Peligro Sísmico de la Línea de Base | **C** C9 | **C** G2-1, G1-15, G5-2 | Pide incorporar el peligro sísmico y las fallas activas a la línea de base de peligros geológicos. |
| R36 | III-1b | Zonificación unidades respuesta sísmica con Ao y PGA y parámetros de diseño | P C9, C19 | P G1-15, G3-1, G2-1 | Pide PGA, sismo máximo creíble, referencias y su relación con los parámetros de diseño. Falta la zonificación por respuesta sísmica (Ao). |
| R37 | III-1c | Análisis de vulnerabilidad y estudio de Riesgo Sísmico | P C30 | P G5-2, G6-1 | Pide cruzar el peligro con las obras y la población; G5-2 nombra la vulnerabilidad. No pide un estudio formal de riesgo sísmico. |
| R38 | III-2 | Incluir evaluación geotécnica de deslizamientos o evaluación de peligro | **C** C10 | **C** G2-4 | Pide respaldar la calificación «muy baja» de deslizamientos con estereogramas y análisis cinemático. |
| R39 | III-3a | Entregar detalle del análisis metodológico de flujos de detritos | **C** C10, C11 | **C** G2-4, G3-8 | Pide fundamentar con modelación la metodología de flujos de detritos (G2-4 critica la Figura 3.5-6). Nadie señala las anomalías concretas del mapa, que no se veían en el texto. |
| R40 | III-3b | Analizar peligro de remoción de material acopiado por erosión/aluviones | **C** C21, C10 | **C** G3-7, G3-8, G4-7, G1-7 | Botadero en el cauce: socavación del pie, erosión y efecto del material arrastrado aguas abajo. |
| R41 | III-4 | Actualizar planes de contingencia para peor escenario aluvial y remociones en masa | **C** C35 | **C** G2-6, G1-16, G3-18, G5-13, G6-9 | Pide incorporar al plan de contingencias el sismo, las remociones y los aluviones, con umbrales y evacuación. |
| R42 | PAS136-1 | Presentar PAS para deposición de estéril interior mina | P C31 | P G4-10 | G4-10 pregunta si el botadero interior mina requiere PAS 136; el oficio real exige presentarlo. C31 diluye la pregunta en «otra autorización». |
| R43 | PAS136-2 | Adjuntar cronograma de fases de crecimiento faltantes del Botadero Nº1 | **C** C37, C4 | **C** G3-9 | Pide el cronograma de llenado del Botadero N°1, que el Anexo 9-A omite por tratarse de un depósito existente. |
| R44 | PAS136-3 | Señalar tipos de pruebas, muestreos o antecedentes que avalen no implementación de obras de manejo de aguas | **C** C20, C21 | **C** G3-6, G3-7, G4-6, G1-8 | Pide la caracterización geoquímica (ABA/NAG, cinéticos) y cuestiona que se descarten obras de manejo de aguas y que «no se producirán infiltraciones». |
| R45 | PAS137-1 | Señalar cómo se asegurará la estabilidad del depósito al usar estéril para cierre | **C** C27 | **C** G3-15 | Pide verificar que retirar estéril del botadero para el cierre no desestabilice sus taludes. |
| R46 | PAS137-2 | Señalar cómo asegurará la estabilidad física y química de la deposición de estéril interior mina | **C** C31, C25, C20 | **C** G4-10, G1-8, G3-13, G4-2 | Pide la estabilidad física del relleno y de los caserones (C25, C31) y la estabilidad química del estéril de relleno (C20). |

Leyenda: **C** = completa, P = parcial, — = no.

### Comentarios sobre la división en filas
- Las 46 filas siguen fielmente la numeración del oficio (I.1-11, II.1-13, III.1-4, PAS 136 1-3, PAS 137 1-2, con subletras separadas).
- R34 (II-13) y R41 (III-4) son cláusulas de arrastre («tomando en cuenta las eventuales modificaciones…») más que observaciones propias, e inflan un poco el denominador.
- R8 (7a) reúne dos valores (10^-7 y 3x10^3 m/d). El oficio repite la errata del EIA en 7a y escribe 3x10^-3 en 7c (R10).
- R12 (8b) junta la justificación de la recarga con el envío de Xterrae (2016), que se superpone con R33.
- El resumen de R39 (III-3a) omite las dos anomalías del mapa de la Figura 3.5-6 que motivan la solicitud; están en la cita.
- R5, R16 y R36 agrupan varias subpeticiones en una fila; no se recomienda partirlas.

## 3. Clasificación del consolidado

| C | Clase | R que cubre | Verificada en eia/ | Nota |
|---|---|---|---|---|
| C1 | valida_no_levantada | — | sí | Se verificó en antecedente_resolucion_2791_2014.txt (2,1 Mt, 4.000 tpd, vida útil hasta septiembre de 2016, sin mención al Botadero N°1) frente a pas136 («incluido el botadero»). |
| C2 | valida_no_levantada | — | sí | Se verificó la Tabla 1.7-2: 1.394 Mt/año x 5 años = 6,97 Mt frente a los 10 Mt declarados, y el estéril rotulado «180 Mton». (El cálculo de 7,8 Mt supone 365 días; con 1.394 Mt/año y 4.300 tpd salen unos 324 días, pero la discrepancia de fondo existe.) |
| C3 | valida_no_levantada | — | sí | Se verificó en cap04 l.3585 («considera el desarrollo de nuevas galerías») y en la nota de la Figura 4.4-36 («Color rojo infraestructura nueva»), frente a «sin nuevas obras». |
| C4 | acierto_r1 | R43 (parcial) | sí | Se verificaron 424.630 m3 acopiados, 36.370 m3 remanentes y 180.000 t/año (cap01). Se acerca a R43 (crecimiento del botadero) con otro foco: el balance. |
| C5 | fuera_de_competencia | — | — | Su núcleo es la condición base del transporte desde Mina Santos (viajes/día), que corresponde a vialidad, aire y el SEA. La relación con el cierre conjunto es tangencial y Mina Santos es otra faena. |
| C6 | valida_no_levantada | — | sí | Se verificó en cap02 l.349 que el área de influencia de vibraciones es «la misma definida para Ruido». La línea de base documenta peligros en quebradas fuera del área. |
| C7 | valida_no_levantada | — | sí | Se verificó en cap02 l.424 y l.459 («restringido a las zonas explotadas», «circunscrita»). El modelo es SEEP/W 2D. |
| C8 | valida_no_levantada | — | sí | Se verificó que no hay RMR, RQD ni secciones de las labores en eia/: solo hay GSI del botadero en pas136. La Res. 2791/2014 trae UCS y criterios de diseño. |
| C9 | acierto_r1 | R35, R36 (parcial) | — | Equivale casi literalmente a III-1a. |
| C10 | acierto_r1 | R38, R39, R40 (parcial) | — | Deslizamientos y flujos de detritos, como en III-2 y III-3a. |
| C11 | acierto_r1 | R39 (parcial) | sí | Se verificó «no alcanzaron a afectar la zona de estudio» frente a «30 cm ... a lo ancho de todo el valle», y 139 mm (síntesis) frente a 114,7 mm (Tabla 3.7-5, T=100). Discute la misma frase que critica R39, aunque con foco hidrológico. |
| C12 | acierto_r1 | R4, R8, R16, R2,R5,R7,R9,R10,R13,R31,R32 (parcial) | — | Es el mejor acierto hidrogeológico, aunque agrupa en una sola observación lo que el oficio real separa en unas 12 solicitudes. |
| C13 | acierto_r1 | R4 (refuerzo), R29 (parcial) | sí | Se verificaron cap04 l.3553 («por debajo ... nivel piezométrico»), Tabla 3.8-5 (≥82 %) y 3.8.4.1 («importancia menor»). |
| C14 | acierto_r1 | R19 (parcial), R29 (parcial), R30 (parcial), R31 (parcial) | — | Ojo: su premisa («no entrega resultados» químicos ni isotópicos) es falsa respecto del EIA completo, porque la sección 3.9 existe y no se entregó al simulado. Coincide con R por el tema, no por la evidencia. |
| C15 | valida_no_levantada | — | sí | Se verificó la Tabla 2-9 de pas136 («Kbs, Kn, Kaa, Ka», «clases 2») frente a la línea de base («ff/m >8-10»). Es formal y de baja gravedad. |
| C16 | valida_no_levantada | — | sí | Se verificó en cap09 l.2371 («Reglamento ... Tranques de Relaves») y l.2403 («contará con resolución»), y en el Resuelvo 6 de la Res. 2791/2014. |
| C17 | valida_no_levantada | — | sí | Se verificaron la Tabla 2-2 de pas136 (0,034 km2, 38°) y la RE 394/2014 (3,6 ha, 460.000 m3, 36°, cuatro bancos de 10 m), frente a 3,7 ha y 50x160x40 m en cap01. |
| C18 | valida_no_levantada | — | sí | Se verificó en pas136 l.1456: «C=40 Kpa ... utilizado por otras empresas ... altura de prisma de hasta 16 m»; aluvio de 50 kPa frente a 0,126 MPa; FS 1,68 y FS de aceptación 1,1. El oficio real no observó la estabilidad del botadero salvo en el cierre (R45). |
| C19 | acierto_r1 | R36 (parcial) | — | Sismo de diseño del botadero sin fuente: se relaciona con los parámetros de diseño que pide III-1b. |
| C20 | acierto_r1 | R44, R46 | — | Estabilidad química del estéril, del botadero y del relleno. |
| C21 | acierto_r1 | R40, R44 | — | Crecidas y flujos en la quebrada del botadero, sin obras de manejo de aguas. |
| C22 | valida_no_levantada | — | sí | Se verificó la «cancha de acopio transitorio» de 100x60 m (cap01 l.734) y que la Tabla 9-1 se limita al Botadero N°1. Es débil: es un acopio existente y no modificado, y la parte de CCMC es de otra faena. |
| C23 | valida_no_levantada | — | sí | Se verificaron «Falta Figura» (pas136 l.1401), la Tabla 2-1 sin vértice 3 y la oración trunca de pas137 l.767. Es formal. |
| C24 | valida_no_levantada | — | sí | Se verificó en la RE 394/2014 «Duración del Proyecto: 4 años (año 2017)» y 215.555 UF, mientras el EIA se remite al «Plan de Cierre vigente». Es extraño que el oficio real no lo pidiera. |
| C25 | acierto_r1 | R46 | — | Estabilidad de caserones con y sin relleno en el cierre. |
| C26 | valida_no_levantada | — | sí | Se verificó en cap04 l.3782 que IHGCI1 tiene certidumbre 0,5 e ICI -16,5, y que se difiere «al Plan de Cierre». |
| C27 | acierto_r1 | R45 | — | Retiro de estéril del botadero para el cierre, como en PAS137-1. |
| C28 | valida_no_levantada | — | sí | Se verificó en cap01 l.3059 «inspecciones visuales» frente a la RE 394/2014 l.311 «se controlará topográficamente». |
| C29 | valida_no_levantada | — | sí | Se verificaron 4,9 ha en la Tabla 2-1 de pas137 frente a 0,35 ha en la RE 394/2014. |
| C30 | acierto_r1 | R37 (parcial) | — | Riesgos geológicos que la evaluación de impactos y el art. 11 no tratan: exposición de obras y población. |
| C31 | acierto_r1 | R46, R42 (parcial) | sí | Se verificó que no hay «subsidencia», «colapso» ni «hundimiento» en eia/, y que cap01 dice que el relleno «aumenta la estabilidad global». |
| C32 | acierto_r1 | R14, R11,R15,R34 (parcial) | — | Balance hídrico. Ojo: afirma que «el Anexo 4-D no se acompaña», y G5-6 advirtió que la carpeta no traía anexos; probablemente es un artefacto del material. |
| C33 | valida_no_levantada | — | sí | Se verificó en cap04: receptor a «900 m» (l.2886) frente a la Tabla 4.4-23 (punto 4 a 440 m y 4,54 mm/s; punto 5 a 410 m). El oficio real no tiene ninguna observación sobre vibraciones. |
| C34 | valida_no_levantada | — | sí | Se verificó en cap06 que las medidas son MC1 (asfalto), MC2 (aguas), MINS1 (cerco), MINS2 (vibraciones, participativa) y MINS3 (modelo), y que ninguna trata la estabilidad física. |
| C35 | acierto_r1 | R41 | — | Contingencias ante riesgos geológicos, como en III-4. |
| C36 | dudosa | — | sí | Su premisa central («el único documento disponible en ese anexo es PMApr024») depende del material entregado: el Anexo 7-A reúne «Política, Reglamentos y Procedimientos» y la carpeta solo traía un archivo. No es verificable y es probablemente falsa para el EIA completo. La parte de comunicación a autoridades es más del SEA y la SMA. |
| C37 | acierto_r1 | R43 | — | Pide el cronograma de llenado del Botadero N°1. |
| C38 | valida_no_levantada | — | sí | Se verificó en cap08 que solo se mide el caudal, con «Límites: No Aplica». Se superpone en parte con la competencia de la DGA. |
| C39 | valida_no_levantada | — | sí | Se verificó en cap08 una medición anual en un único punto, la estación de Candelaria, mientras las tronaduras son diarias. |

## 4. Cobertura por tema

| Tema | R | n | Consolidado (C/P/no) | Cobertura cons. | Cobertura bruto |
|---|---|---|---|---|---|
| T1 Hidrogeología: pozos, unidades y parámetros (3.8.4) | R1–R16 | 11 | 3/5/3 | 50,0 % | 50,0 % |
| T2 Hidrogeología: balance hídrico y flujos (3.8.5) | R11–R15 | 5 | 1/3/1 | 50,0 % | 60,0 % |
| T3 Hidroquímica: línea de base de calidad de agua subterránea (3.9) | R17–R30 | 14 | 0/3/11 | 10,7 % | 10,7 % |
| T4 Síntesis, antecedentes, referencias y arrastre a impactos | R31–R34 | 4 | 0/3/1 | 37,5 % | 37,5 % |
| T5 Peligro y riesgo sísmico | R35–R37 | 3 | 1/2/0 | 66,7 % | 66,7 % |
| T6 Remociones en masa, flujos de detritos y aluviones | R38–R40 | 3 | 3/0/0 | 100,0 % | 100,0 % |
| T7 Contingencias ante riesgos naturales | R41–R41 | 1 | 1/0/0 | 100,0 % | 100,0 % |
| T8 PAS 136 (Botadero N°1 y estéril interior mina) | R42–R44 | 3 | 2/1/0 | 83,3 % | 83,3 % |
| T9 PAS 137 (estabilidad en el cierre) | R45–R46 | 2 | 2/0/0 | 100,0 % | 100,0 % |

Temas que el oficio real no tocó y que el simulado sí cubrió (con evidencia verificada): vibraciones (C33, C39), plan de seguimiento (C37 en parte, C38), actualización integral del plan de cierre y garantía (C24, C28, C29), estabilidad del Botadero N°1 en operación (C17, C18), área de influencia (C6, C7), alcance de la modificación (C1-C3) y geomecánica de la mina (C8, C31).

## 5. Conclusiones

### Qué detecta bien
- **Núcleo geológico y minero.** En riesgos naturales, contingencias y los PAS 136 y 137 (R35-R46) el consolidado cubre las 12 filas: 9 completas y 3 parciales (cobertura de 87,5 %). Aparecen casi literalmente el peligro sísmico (C9), los deslizamientos y flujos de detritos (C10), el botadero en el cauce (C21), la geoquímica del estéril (C20), el cronograma del botadero (C37), el retiro de estéril para el cierre (C27) y la estabilidad del relleno interior mina (C31, C25).
- **Hidrogeología conceptual de la sección 3.8.** Ve que la roca está mal caracterizada, que faltan el mapa piezométrico y las direcciones de flujo, que los valores de K no tienen respaldo y que el balance no cuadra (C12, C32). Lo agrupa en observaciones amplias, y por eso muchas filas quedan solo como parciales.
- **Precisión alta: 94,9 %.** Solo C5 queda fuera de competencia y solo C36 es dudosa. Las 20 válidas no levantadas se verificaron en el EIA, y varias son de peso: el plan de cierre aprobado vencía en 2017 (C24), el estudio de estabilidad del botadero usa una cohesión «utilizada por otras empresas» (C18) y las distancias de vibraciones son inconsistentes (C33).

### Qué se le escapa y por qué
1. **Material no entregado (causa principal).** La sección 3.9, línea de base de calidad de agua subterránea, no estaba en `eia/`, y de ella salen 14 filas (R17-R30, el 30 % de R1). Solo hay tres coincidencias parciales débiles (C14 → R19, R29 y R30). Tampoco venían los anexos (3.8-A con la estratigrafía de pozos, 4-D, 7-A completo, Apéndice 9-A.1), ni las figuras del texto: las anomalías del mapa de la Figura 3.5-6 de R39 no se ven en el texto. Ese faltante además **contamina** dos observaciones: C14 afirma que no hay resultados químicos ni isotópicos, y C36 que el Anexo 7-A solo contiene un plan de residuos peligrosos. Ambas premisas son probablemente falsas para el EIA completo. Sin la sección 3.9, la cobertura ponderada sube de 46,7 % a 62,5 %.
2. **Criterio propio del revisor real: granularidad.** El hidrogeólogo de SERNAGEOMIN revisó línea por línea con 34 solicitudes puntuales: pozos 1-13 sin mencionar (R1), ubicación de la prueba DICTUC (R6), la quebrada como acuífero secundario (R3), escalas y figuras. El encargo del simulado (5 a 20 observaciones por revisor, priorizar lo estructural, unir lo similar, descartar erratas) empuja a observaciones paraguas que cubren muchas filas a medias: 17 parciales frente a 13 completas.
3. **Fallas dentro del material entregado.** (a) No pidió los informes citados (Xterrae 2016, base de todo el balance; Montgomery; DICTUC): es R33, lo **único que SERNAGEOMIN reiteró en la ronda 2**, y el perfil sí incluye «referencias bibliográficas». (b) No vio la contradicción interna de la sección 3.8.5, que en párrafos contiguos atribuye el agua de los niveles superiores a sondajes en abanico y a la vez a una química similar a la del acuífero aluvial (R11 y R29). (c) No hay zonificación por respuesta sísmica ni un estudio formal de vulnerabilidad y riesgo sísmico (R36 y R37 quedan parciales).
4. **Distribución del esfuerzo distinta del real.** Unas 20 observaciones (51 %) son válidas pero el revisor real no las levantó: vibraciones, seguimiento, cierre integral, área de influencia, cartografía. No son errores, pero muestran que el simulado reparte el esfuerzo de forma pareja por capítulos, mientras la Dirección Regional de Atacama concentró el 74 % en hidrogeología. Ni el perfil (que pone la hidrogeología como ítem 1, con 625 observaciones) ni el reparto en 6 grupos (solo G2 cubría la línea de base completa) reflejaron ese peso.

### ¿La consolidación perdió aciertos?
- Casi nada: usó 102 de las 105 observaciones en bruto, y las 3 descartadas (G5-15, G6-8 y G6-18, sobre códigos, la medida MC2 y la exigibilidad) no corresponden a ninguna R. La cobertura bajó de 47,8 % en el bruto a 46,7 % en el consolidado.
- Hubo **dilución al fusionar**: (i) R12 pasa de parcial a no, porque C32 omitió la frase de G2-9 sobre la recarga de 0,05 L/s sin justificar; (ii) R42 se debilita, porque G4-10 preguntaba explícitamente si el «botadero interior mina» requiere PAS 136 y C31 lo convierte en «otra autorización»; (iii) C30 dejó fuera la palabra «vulnerabilidad» de G5-2, que acercaba esa observación a R37. Además, C32 afirma que «el Anexo 4-D no se acompaña» aunque G5-6 había advertido que los anexos no estaban en la carpeta: el consolidador convirtió una limitación del material en una omisión del titular.

### Recomendaciones concretas
1. **Entregar el EIA completo** (todas las secciones de línea de base, incluida la 3.9, más anexos y figuras) o, como mínimo, pedir a cada revisor que liste las secciones citadas que no encontró y que **no afirme omisiones** sobre ellas. El consolidador debería rebajar a confianza baja toda omisión basada en anexos ausentes.
2. **Agregar un revisor dedicado a hidrogeología e hidroquímica** con lista de chequeo línea por línea: todos los pozos citados y su ubicación; las pruebas de bombeo (número, método, pozos de observación, S); el origen de cada valor de K; el balance con todos sus términos; flujos en perfil y en planta; diagramas de Piper, Stiff e isótopos; balance iónico; tablas contra la NCh 409. Debería tener un tope de observaciones mayor que el resto, porque es lo que más pesa en SERNAGEOMIN Atacama.
3. **Regla fija de referencias:** pedir siempre el envío de los informes citados que sustentan cifras clave (Xterrae 2016). Es barato y fue lo único que SERNAGEOMIN reiteró en la ronda 2.
4. **Buscar contradicciones dentro de una misma sección** (no solo entre capítulos), por ejemplo el origen del agua en la sección 3.8.5.
5. **Consolidar sin aplanar:** al fusionar, conservar como subletras (a, b, c) las solicitudes puntuales de cada revisor y las preguntas regulatorias explícitas («¿requiere PAS 136?»). Ajustar el tope de 20 a 45 observaciones al peso real de cada componente: más hidrogeología y menos vibraciones y seguimiento, salvo que el perfil regional indique otra cosa.
6. **Riesgo sísmico completo:** agregar al perfil la secuencia que pide SERNAGEOMIN: peligro, zonificación por respuesta sísmica (Ao y PGA de diseño), vulnerabilidad y riesgo.
