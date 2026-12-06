# Evaluación: simulación de la revisión del SAG, EIA «Cierre Operacional Mina Cardenilla», ronda 1

Referencia: ORD. N° 1917 del SAG Valparaíso (22-07-2021), separado en 15 filas R1-R15. Rondas posteriores: ORD. N° 3200 (2022, Adenda) y ORD. N° 2501 (2024, Adenda complementaria). Métodos: **Claude** (5 revisores, 135 observaciones) e **inkling** (14 observaciones).

## 1. Resumen de métricas

| Métrica | Claude | inkling |
|---|---|---|
| Observaciones simuladas | 135 | 14 |
| Temas únicos | 66 | 14 |
| R1 detectadas: completas | 9 | 0 |
| R1 detectadas: parciales | 6 | 8 |
| R1 no detectadas | 0 | 7 |
| **Cobertura ponderada** (completas + 0,5·parciales)/15 | **0.800** | **0.267** |
| Cobertura ponderada sobre 11 solicitudes únicas (sensibilidad) | 0.773 | 0.227 |
| Temas acierto_r1 | 18 (27.3 %) | 7 (50.0 %) |
| Temas anticipa_posterior | 11 (16.7 %) | 1 (7.1 %) |
| Temas valida_no_levantada | 34 (51.5 %) | 2 (14.3 %) |
| Temas fuera_de_competencia | 2 (3.0 %) | 1 (7.1 %) |
| Temas dudosa | 1 (1.5 %) | 3 (21.4 %) |
| **Útiles** (acierto + anticipa + válida) | **63 (95.5 %)** | **10 (71.4 %)** |
| Observaciones de Claude por clase (sobre 135) | acierto 37 · anticipa 32 · válida 63 · fuera 2 · dudosa 1 | n/a |

En inkling cada observación cuenta como un tema; I-1 e I-6 (medidas de fauna y rescate) se solapan en parte. La cobertura sobre 11 solicitudes únicas fusiona R5-R7 y R9-R10, que vienen de un mismo párrafo, y excluye R4, que es una aclaración. El orden entre los dos métodos no cambia.

## 2. Observaciones reales R1-R15 frente a cada método

| R | Capítulo / componente | Observación real (resumen) | Claude | ids Claude | inkling | ids inkling |
|---|---|---|---|---|---|---|
| R1 | descripcion_proyecto / general | EIA carece de información relevante: confusa e imprecisa sobre obras y acciones; tabla 1-2 señala modificaciones respecto a fase de operación y construcción. | **parcial** | G1-4, G1-1, G1-3, G2-14 | **no** | — |
| R2 | descripcion_proyecto / general | EIA debe ser coherente con PdC (RE N° 12/2019 SMA) y explicar relación con él; falta información de reparación de daños sobre ecosistema de bosque de preservación intervenido. | **parcial** | G1-4 | **no** | — |
| R3 | descripcion_proyecto / general | Titular debe señalar claramente cómo el proyecto modifica la fase de cierre aprobada mediante la RCA 242/2008. | **parcial** | G1-4, G1-28 | **no** | — |
| R4 | descripcion_proyecto / general | Aclaración: la fase de operación comprende todas las obras y acciones asociadas al cierre y el seguimiento de medidas ambientales comprometidas. | **parcial** | G1-14, G4-1, G4-19 | **no** | — |
| R5 | area_influencia / suelo | No define área de influencia para suelo; debe identificarse área asociada al cierre y respaldarse en KMZ/Shape con metadata. | **completa** | G2-5, G1-1, G1-14 | **parcial** | I-3 |
| R6 | area_influencia / flora_vegetacion | No define área de influencia para flora y vegetación; debe identificarse área asociada al cierre y respaldarse en KMZ/Shape con metadata. | **completa** | G1-16, G3-14, G3-16 | **parcial** | I-3 |
| R7 | area_influencia / fauna | No define área de influencia para fauna; debe identificarse área asociada al cierre y respaldarse en KMZ/Shape con metadata. | **completa** | G1-15, G3-14 | **parcial** | I-3 |
| R8 | linea_base / suelo | No presenta mapa digital SIG de unidades homogéneas de suelo con representatividad de muestreo, CCU, obras temporales/permanentes y metadata. | **completa** | G2-3, G2-1, G2-5 | **no** | — |
| R9 | linea_base / flora_vegetacion | No entrega en formato digital (shape/kmz) los puntos de monitoreo de flora y vegetación con metadata (georreferenciación, ambiente, fecha, riqueza y abundancia). | **completa** | G3-35 | **parcial** | I-10 |
| R10 | linea_base / fauna | No entrega en formato digital (shape/kmz) los puntos de monitoreo de fauna con metadata (georreferenciación, ambiente, fecha, riqueza y abundancia). | **completa** | G3-35, G3-3, G4-17 | **parcial** | I-4 |
| R11 | linea_base / fauna | Campañas de fauna realizadas en temporadas no representativas (primavera y verano tardío); no favorecen detección de fauna. | **completa** | G3-2, G3-8, G4-17 | **parcial** | I-4 |
| R12 | art11 / general | Evaluación debe considerar para cada componente las modificaciones respecto a lo ya aprobado en la RCA 242/2008, incluyendo exigencias producto de la operación. | **parcial** | G1-4, G4-18 | **no** | — |
| R13 | art11 / fauna | Realizar nueva evaluación de impacto para el componente fauna, sobre antecedentes de línea base deficiente. | **completa** | G3-30, G4-12, G5-6 | **parcial** | I-8 |
| R14 | art11 / fauna | La evaluación de flora y vegetación no evalúa la pérdida de bosque de preservación y ejemplares en categoría como impacto sobre el hábitat de fauna. | **parcial** | G5-6, G4-18, G4-12 | **no** | — |
| R15 | seguimiento / suelo | No define medidas ni seguimiento para suelo y fauna para evaluar recuperación/restauración, ni seguimiento de prevención de procesos erosivos. | **completa** | G2-19, G3-34, G5-28, G4-13, G2-12, G5-22, G3-27, G5-20, G2-11 | **parcial** | I-1, I-6, I-5 |

### Justificaciones

- **R1**. *Claude (parcial):* Detecta que la descripción es confusa (superficies incompatibles; RCA 242/2008 vs lo existente), pero no que la Tabla 1-2 modifica la operación y la construcción en vez del cierre. *inkling (no):* No hay observación sobre la descripción del proyecto ni sobre su relación con la RCA.
- **R2**. *Claude (parcial):* G1-4 pide declarar la vegetación intervenida sin RCA y las medidas de reparación sobre esas superficies; no menciona el PdC de la SMA (RE 12/2019), que no aparece en el material entregado. *inkling (no):* Sin mención de reparación ni del PdC.
- **R3**. *Claude (parcial):* Compara lo aprobado en la RCA 242/2008 con lo existente y pregunta qué compromisos de la RCA se mantienen; no pide explicar cómo se modifica la fase de cierre aprobada. *inkling (no):* Sin observación.
- **R4**. *Claude (parcial):* Advierte que las obras de cierre (12 meses, canales permanentes, riego de 3 años) no se tratan como fase con impactos; no reencuadra las fases como lo hace el SAG. *inkling (no):* I-1 menciona 'todas las fases' solo para medidas de fauna.
- **R5**. *Claude (completa):* Pide justificar el AI de suelo con las obras efectivas y entregar el polígono SIG y las superficies por UHS. *inkling (parcial):* Pide justificar el AI por componente y la metadata SHP/KMZ, pero en general; da por definida el AI de suelo (80 ha).
- **R6**. *Claude (completa):* Pide el criterio de delimitación del AI de flora, la superficie por formación y obra, y cartografía SIG. *inkling (parcial):* Genérica por componente; no detecta la falta de criterio de flora.
- **R7**. *Claude (completa):* Detecta que el AI de fauna es solo 'el espacio que ocupa el proyecto'; pide justificación por vagilidad y SIG. *inkling (parcial):* Genérica; su evidencia cita 25 m de ruido como AI de fauna sin cuestionarla.
- **R8**. *Claude (completa):* Pide una cobertura SIG de puntos, UHS y obras con metadatos, la representatividad de las calicatas y la CCU por UHS. *inkling (no):* I-5 e I-9 tratan el suelo, pero no piden el mapa de UHS/CCU.
- **R9**. *Claude (completa):* Pide shape/KMZ con metadatos de los puntos de flora, las formaciones y las bases de datos. *inkling (parcial):* Pide transectos monumentados, planillas y ubicación de especies, pero no el formato digital ni la representatividad.
- **R10**. *Claude (completa):* Pide shape/KMZ de los transectos de fauna y una cartografía de transectos sobre formaciones y obras para juzgar la representatividad. *inkling (parcial):* Pide diseño muestral (réplicas, superficie, hábitat por sectores), pero no los puntos en formato digital.
- **R11**. *Claude (completa):* No hay campaña de primavera; no se detectaron anfibios y hay pocos reptiles por la época; pide una campaña en época de actividad. *inkling (parcial):* Pide 'cubrir todas las temporadas' con la frase del perfil; su evidencia dice que solo hubo campaña de invierno, lo que es falso, y no vincula la época con la detección.
- **R12**. *Claude (parcial):* Pide evaluar las partes no autorizadas y la acumulación con las intervenciones mineras históricas; no pide la evaluación por componente frente a lo aprobado. *inkling (no):* Sin observación.
- **R13**. *Claude (completa):* Pide reevaluar C-FA-1 porque se apoya en una LB parcial (solo verano), sin escenario más desfavorable ni mortalidad. *inkling (parcial):* Pide rehacer la predicción con escenario más desfavorable y máximas densidades, pero no la vincula con una LB deficiente.
- **R14**. *Claude (parcial):* Señala que C-FA-1 ignora la coincidencia con la pérdida de bosque de preservación (sinergia) y el hábitat por especie; no lo formula como 'el bosque como hábitat de fauna'. *inkling (no):* Sin observación.
- **R15**. *Claude (completa):* Faltan medidas y seguimiento de suelo y fauna; incluye el seguimiento de la erosión (G2-19). *inkling (parcial):* Pide medidas de fauna y restitución de suelo, pero no seguimiento de suelo, de fauna ni de la erosión.

### Notas sobre la separación en filas

- R5, R6 y R7 vienen de un mismo párrafo (AI de suelo, flora y fauna) y R9-R10 de dos párrafos paralelos: la lista de 15 da más peso a la cartografía SIG.
- R1 y R3 se solapan: el párrafo introductorio (R1) ya dice que no se identifica cómo se modifica la fase de cierre de la RCA 242/2008, y R3 lo repite como solicitud.
- R4 es una aclaración al titular sobre cómo entender las fases, no una solicitud.
- R2 junta dos asuntos (coherencia con el PdC de la SMA y reparación del bosque de preservación). Su pregunta_chequeo lee 'PdC' como 'Plan de Cierre', pero es el Programa de Cumplimiento aprobado por la RE N° 12/2019 de la SMA.
- R15 une tres asuntos: medidas/seguimiento de suelo, de fauna y seguimiento de la erosión; se clasificó como componente 'suelo'.
- Por la redacción del oficio, el párrafo inicial de 'Efectos del art. 11' (R12) también funciona como marco de R13 y R14.

## 3. Temas de Claude y su clase

| Tema | Resumen | ids | n | Clase | Referencia / nota |
|---|---|---|---|---|---|
| T1 | Superficies del proyecto y por obra incompatibles entre capítulos (43,65 / ~128 / 131 / 68,91 / 80 ha; botaderos, campamento); pedir tabla única y SIG | G1-1, G1-3, G2-14 | 3 | acierto_r1 | R1 (parcial), apoya R5 |
| T2 | Ancho, longitud y superficie de intervención de los canales incompatibles (2 m vs 8 m; 3.234 vs 3.393 m; 0,65 / 2,45 / 2,70 ha) y recálculo de C-SU-1, flora y compensación | G1-2, G2-8, G4-3, G5-3, G5-4, G4-10 | 6 | valida_no_levantada | Verificado: Tabla 4-31 vs tabla vegetación nativa Cap. 5 |
| T3 | Relación con la RCA 242/2008: obras existentes no autorizadas (botadero 1,23 ha aprobado vs 20,7 ha; cantera Lumbrera), superficie intervenida sin RCA y su reparación | G1-4 | 1 | acierto_r1 | R1, R2, R3, R12 (parcial) |
| T4 | Caminos de tránsito y accesos a los canales no descritos (longitud, ancho, nuevos vs existentes, SIG) | G1-5, G1-21 | 2 | valida_no_levantada | Relacionado con R3 (camino de 1.470 m en Adenda), pero objeto distinto |
| T5 | Origen, volumen y área de extracción del material de cobertura (tierra vegetal, arcilla, empréstito) y suficiencia de 15 cm de cobertura | G1-6, G2-13, G4-4 | 3 | valida_no_levantada | Verificado: Cap. 1 menciona empréstito y arcilla sin origen |
| T6 | Manejo del suelo escarpado (separar, acopiar y reutilizar el horizonte superficial) y medidas de restitución del suelo | G1-7, G2-12, G5-22 | 3 | acierto_r1 | R15 (medidas para suelo) |
| T7 | Plan de revegetación del cierre: diseño y densidades, extensión a todas las superficies, criterios cuantitativos de éxito, calendario, riego e inclusión en el seguimiento | G1-8, G1-9, G1-10, G1-11, G4-21, G5-27 | 6 | anticipa_posterior | R2: indicadores ecosistémicos de revegetación, plazos de contingencia, independencia del riego |
| T8 | Especies exóticas, plagas y sanidad del material vegetal e importado (art. 6 h RSEIA) | G3-36, G5-10 | 2 | valida_no_levantada | Competencia SAG (exóticas/plagas) |
| T9 | Medidas de manejo de fauna en despeje y obras: ahuyentamiento, rescate de reptiles y micromamíferos, restricción por época reproductiva | G1-12, G3-27, G4-13, G5-20 | 4 | acierto_r1 | R15 (no define medidas para fauna) |
| T10 | PAS 146 ausente: justificar o presentar captura/relocalización | G1-13, G3-28, G5-21 | 3 | anticipa_posterior | R2 y R3: PAS 146 no cumple requisitos |
| T11 | Impactos de la fase de cierre y de todas las obras (no solo canales) sobre suelo, flora y fauna no evaluados; AI limitada a construcción | G1-14, G1-23, G2-9, G3-31, G4-1, G5-11 | 6 | acierto_r1 | R4 y R12 (parcial), apoya R5 |
| T12 | Área de influencia de flora y de fauna sin criterio de delimitación (fauna = 'espacio que ocupa el proyecto'), superficies distintas y sin cartografía SIG | G1-15, G1-16, G3-14 | 3 | acierto_r1 | R6, R7 |
| T13 | Área de influencia de suelo: justificar el límite con las obras efectivas, polígono SIG y superficie por UHS/CCU | G2-5 | 1 | acierto_r1 | R5, apoya R8 |
| T14 | Ruido sobre fauna: AI de 25 m, umbral único de 85 dB, receptores sin vínculo con la LB, Guía SEA, frase 'superan los máximos' contradictoria | G1-17, G3-33, G4-14, G5-9 | 4 | valida_no_levantada | Verificado: Cap. 5 'los niveles de ruido superan los máximos indicados' |
| T15 | Material particulado sedimentable sobre la vegetación y los guayacanes (depositación, criticidad) | G1-18, G4-20 | 2 | anticipa_posterior | R3 pide LB de calidad del aire y MPS (coincidencia débil: otro objeto) |
| T16 | Sitio Prioritario Cordillera El Melón: localización contradictoria (dentro / límite / inmediato), argumento de 'área intervenida' con RCA ajenas, conectividad | G1-19, G3-15, G4-11 | 3 | valida_no_levantada | Verificado: Cap. 2 cita RCA 867/2006, 352/2016, 36/2018 y 43/2018 |
| T17 | Art. 8 / art. 11 d): el EIA ingresa por el sitio prioritario pero concluye que el literal d) no aplica; reanalizar con cifras | G3-32, G5-1 | 2 | valida_no_levantada |  |
| T18 | Obras temporales: Cap. 1 dice que no hay, Cap. 2 y 4 mencionan frentes e instalación de faenas | G1-20 | 1 | valida_no_levantada |  |
| T19 | Riesgo de erosión: suelos altamente erosionables, descargas concentradas de los canales en quebradas, disipación y mantención post-cierre | G1-22, G2-11, G4-19 | 3 | anticipa_posterior | R3: cuantificar riesgo de erosión, umbrales y acciones; apoya R15 y R4 |
| T20 | Significancia de C-SU-1: efectos art. 6 a), 'no provee servicios ecosistémicos', evaluación por UHS | G2-10, G4-2, G5-5 | 3 | anticipa_posterior | R2: reevaluar respuesta 47 sobre servicios ecosistémicos |
| T21 | Cercos, pretiles y excavaciones: permeabilidad y atrapamiento de fauna (incluido el cerco de exclusión M-C-FV-01 con púas) | G1-24, G3-26, G5-19 | 3 | valida_no_levantada |  |
| T22 | PAS 160: alcance de la superficie (patio de RISES omitido; 454,5 vs 467 m²; características constructivas distintas) | G1-25, G2-15 | 2 | valida_no_levantada | El SAG en R3 se declaró conforme con 55 m²; inconsistencia verificable |
| T23 | PAS 160: suelo del emplazamiento caracterizado con la calicata 6 (a ~120 m, pendiente >60 %); pedir calicata en el sitio | G1-26, G2-17, G5-29 | 3 | anticipa_posterior | R2: contradicción de pendiente de la calicata 6, posterga PAS 160 |
| T24 | PAS 160: coordenadas de las bodegas no calzan con la superficie declarada; huso | G2-16 | 1 | valida_no_levantada |  |
| T25 | PAS 160: rol del predio, planos firmados y compatibilidad con el instrumento de planificación territorial | G2-18 | 1 | fuera_de_competencia | Requisito urbanístico de SEREMI MINVU |
| T26 | Textos ajenos al proyecto o erróneos (fotovoltaico, tronaduras, mina subterránea, 'fase de operación', remisión a Cap. 3) | G1-27, G5-30 | 2 | valida_no_levantada | Verificado: Cap. 2 'captar la energía del Sol' |
| T27 | Compromisos del cierre no formalizados (Cap. 13 'sin compromisos' vs plantación y riego del Cap. 1); qué compromisos de la RCA 242/2008 se mantienen | G1-28 | 1 | acierto_r1 | R3 (parcial), apoya R15 |
| T28 | Estructuras remanentes y período de mantención post-cierre (estabilidad, responsable, guía de cierre) | G1-29 | 1 | fuera_de_competencia | Plan de cierre minero: SERNAGEOMIN (Ley 20.551) |
| T29 | LB suelo: calicatas 7 a 20 solo 'estrato rocoso' sin horizontes ni dimensiones; representatividad respecto de las obras | G2-1 | 1 | acierto_r1 | R8 (representatividad del muestreo) |
| T30 | LB suelo: clase de pendiente y CCU mal asignadas (Tabla 3-14: calicatas de 15-30 % clasificadas 'escarpado') | G2-2 | 1 | anticipa_posterior | R2: mapa de pendientes con rangos de la Pauta SAG, corregir tabla 48; R3 |
| T31 | LB suelo: asignación de puntos a UHS, coordenadas duplicadas, fichas mal rotuladas; cobertura SIG de puntos, UHS y obras con metadatos | G2-3 | 1 | acierto_r1 | R8 |
| T32 | LB suelo: análisis de laboratorio sin muestras, método ni certificados (MO 7,4 % en unidad rocosa) | G2-4 | 1 | valida_no_levantada |  |
| T33 | LB suelo: bibliografía CIREN no vinculada a las UHS; 'Millisoles' no verificados | G2-6 | 1 | valida_no_levantada |  |
| T34 | LB suelo: clases de erosión incoherentes entre tablas y texto | G2-7 | 1 | valida_no_levantada | Se relaciona con el argumento del SAG en R3 (erosión moderada y severa) |
| T35 | Fauna: estado de conservación inconsistente o desactualizado y campaña de invierno no integrada en los capítulos (cóndor, culpeo, especies 'S' de la Ley de Caza) | G3-1, G3-9, G3-10, G4-16, G5-8 | 5 | valida_no_levantada | Verificado: Cap. 2/4/5 'No se registraron especies en categoría'; anexo verano 'no así para la quinta región' |
| T36 | Fauna: representatividad temporal y detectabilidad (sin campaña de primavera, cero anfibios, pocos reptiles, datos antiguos) | G3-2, G3-8, G4-17 | 3 | acierto_r1 | R11 |
| T37 | Fauna: diseño muestral (transectos distintos entre campañas, sin réplicas, no asignados por ambiente); cartografía de transectos sobre formaciones y obras | G3-3 | 1 | acierto_r1 | R10 (representatividad); anticipa R2 (mapa de ambientes) |
| T38 | Fauna: sectores altos del poniente no prospectados y 'homologados' | G3-4 | 1 | valida_no_levantada | Verificado: anexo verano 'impidieron acceder a las zonas más altas' |
| T39 | Fauna: densidades y cifras inconsistentes (anchos de banda, totales, 33/34 especies, porcentajes) | G3-5, G3-6, G5-7 | 3 | valida_no_levantada |  |
| T40 | Fauna: sin cámaras trampa para carnívoros medianos ni detección de quirópteros | G3-7 | 1 | valida_no_levantada |  |
| T41 | Fauna: lista potencial sin filtrar por hábitat (aves acuáticas) | G3-11 | 1 | valida_no_levantada | Bajo valor |
| T42 | Fauna: conclusiones ecológicas sin respaldo; índices por grupo y curvas de acumulación de especies | G3-12 | 1 | anticipa_posterior | R2: la curva de acumulación no llega a la asíntota |
| T43 | Fauna: antecedentes formales de los informes (resolución SAG de captura, profesionales) | G3-13 | 1 | valida_no_levantada | Bajo valor |
| T44 | Respaldo digital (shape/KMZ con metadatos) de las LB de flora y fauna: puntos, transectos, formaciones, bases crudas | G3-35 | 1 | acierto_r1 | R9, R10 |
| T45 | Superficie de cada formación vegetal intervenida por obra y fase | G3-16 | 1 | acierto_r1 | R6 (AI flora por obras) |
| T46 | Flora: muestreo por observación directa y Braun-Blanquet, sin parcelas cuantitativas | G3-17 | 1 | anticipa_posterior | R2 y R3: método semicuantitativo insuficiente |
| T47 | Flora: inconsistencias del informe (formaciones, puntos, superficies, porcentajes) | G3-18 | 1 | valida_no_levantada |  |
| T48 | Flora: una sola campaña de primavera y datos de 2017-2019 | G3-19 | 1 | valida_no_levantada |  |
| T49 | Flora: exclusión de 4 especies del listado sin respaldo | G3-20 | 1 | valida_no_levantada | Bajo valor |
| T50 | Flora: otras especies en categoría (Eriosyce aurata VU, Pellaea myrtillifolia NT) y cactáceas no evaluadas ni con medidas | G3-21, G3-23, G4-7, G5-2 | 4 | anticipa_posterior | R3: 7 especies en categoría sin cuantificar ejemplares |
| T51 | Censo de Porlieria chilensis con coordenadas repetidas (9 ejemplares en 6 posiciones) | G3-22, G4-8 | 2 | valida_no_levantada | Verificado: Tabla 24 del anexo 3-8 |
| T52 | Jerarquía de mitigación: micro-ruteo de canales para evitar guayacanes, franja de 8 m | G5-13 | 1 | valida_no_levantada |  |
| T53 | C-FA-1: reevaluar la pérdida de hábitat de fauna (LB incompleta, mortalidad directa, escenario más desfavorable, sinergia con la pérdida de bosque) | G3-30, G4-12, G5-6 | 3 | acierto_r1 | R13, R14 (parcial); anticipa R2 (superficie total) |
| T54 | Metodología de valoración: umbral de significancia (345) y atributos incoherentes en la matriz | G4-5, G4-6 | 2 | valida_no_levantada | Verificado: Tabla 4-6 'Entre 345 y 512' |
| T55 | C-FV-3 (alteración de hábitat de guayacán) no significativo y sin medidas | G4-9, G5-12 | 2 | valida_no_levantada |  |
| T56 | Efectos acumulativos y sinérgicos con las intervenciones mineras históricas y el sitio prioritario | G4-18 | 1 | acierto_r1 | R12 y R14 (parcial) |
| T57 | Atropello de fauna y luminosidad nocturna | G4-15 | 1 | valida_no_levantada | Bajo valor |
| T58 | Trasplante de guayacán M-M-FV-01: sitio receptor, indicador 'en lo posible 100 %', profesionales, propagación | G3-24, G5-14 | 2 | valida_no_levantada |  |
| T59 | Compensación de flora: cifras (1.580 / 900 / 675), sitios 'a definir', adicionalidad respecto de la revegetación de cierre y equivalencia | G3-25, G5-15, G5-16, G5-17, G5-18 | 5 | anticipa_posterior | R2: capacidad de acogida del sitio de enriquecimiento; criterios de la Guía de compensación |
| T60 | M-C-FV-02: guano y fungicidas (sanidad) e indicadores de ejecución en vez de efectividad | G5-23 | 1 | valida_no_levantada |  |
| T61 | Seguimiento del suelo y de la erosión | G2-19 | 1 | acierto_r1 | R15 |
| T62 | Seguimiento de fauna | G3-34, G5-28 | 2 | acierto_r1 | R15; anticipa R2 (indicador de fauna en tabla 119) |
| T63 | Seguimiento del trasplante con parámetros cualitativos y sin frecuencia | G5-25 | 1 | valida_no_levantada |  |
| T64 | Seguimiento de la regeneración natural: diseño de 120 parcelas de 1 m² | G5-26 | 1 | valida_no_levantada |  |
| T65 | Códigos de medidas distintos entre Cap. 7 y Cap. 9 | G5-24 | 1 | valida_no_levantada | Verificado |
| T66 | Plan de contingencias de fauna | G3-29 | 1 | dudosa | El Cap. 8 de contingencias no estaba en el material; la omisión no se verificó |

Evidencias de Claude verificadas en `eia/` (18): G1-4, G1-15, G1-19, G1-27, G2-2, G2-3, G2-10, G3-4, G3-9, G3-22, G3-33, G3-35, G4-5, G4-7, G5-2, G5-8, G5-15, G5-24. Todas las citas se encontraron como se citan. G3-33 detecta una frase contradictoria real del Cap. 5, aunque probablemente sea una errata («superan» por «no superan»).

## 4. Clasificación de inkling

| id | Observación | Clase | Justificación |
|---|---|---|---|
| I-1 | Se solicita al titular presentar medidas de mitigación de fauna cuantitativas y medibles (disuasores, perturbación controlada, rescate/relocalización, dispositivos anticolisión, vallado), que cubran todas las fases del proyecto (construcción y cierre) y que consideren las especies en categoría y la época reproductiva. | acierto_r1 | R15 (parcial): medidas de fauna en todas las fases. |
| I-2 | Se solicita al titular presentar el plan de contingencias de fauna, contemplando fauna lesionada, colisiones, barotrauma y rescate, con notificación a la autoridad ambiental, responsabilidad del titular, coordinación con centros autorizados y coordenadas UTM. | dudosa | Plantilla del perfil (barotrauma, colisiones: propio de eólicos); el Cap. 8 de contingencias no se revisó. |
| I-3 | Se solicita al titular justificar el buffer del área de influencia por componente, verificar la consistencia de superficies entre texto, tablas y shapefiles, y entregar metadata de shapefiles/Kmz de la cartografía SIG. | acierto_r1 | R5-R7 (parcial): AI por componente con metadata SHP/KMZ, en términos genéricos. |
| I-4 | Se solicita al titular actualizar la línea base de fauna, cubriendo todas las temporadas, y presentar el diseño muestral completo (réplicas, superficie, horas-hombre, hábitat por sectores y esfuerzo de muestreo acorde al proyecto). | acierto_r1 | R11 y R10 (parcial). La evidencia malinterpreta el EIA: dice que solo hubo campaña de invierno, pero hubo dos de verano. |
| I-5 | Se solicita al titular presentar el destino final de los excedentes de suelo (escarpe) conforme a la ordenanza municipal, las medidas de lavado de camiones con áridos autorizados y la restitución de suelo vegetal, además de la evaluación diferenciada por ambientes. | acierto_r1 | R15 (parcial): restitución del suelo vegetal y destino del escarpe; arrastra plantilla irrelevante (ordenanza municipal, lavado de camiones). |
| I-6 | Se solicita al titular presentar el plan de rescate/relocalización de fauna con profesionales, duración, coordenadas efectivas, horario/temporada, tiempo máximo de mantención, transporte, distancia de sitios y sitios caracterizados y georreferenciados, con indicador de éxito medible. | acierto_r1 | R15 (parcial): plan de rescate y relocalización; anticipa además el PAS 146 de R2/R3. |
| I-7 | Se solicita al titular presentar mapas SIG de isolíneas de ruido y PPV para el escenario más desfavorable, modelación con receptores de fauna, horarios, barreras acústicas georreferenciadas y evaluación de vibraciones de tronaduras en sector terrestre y marino. | dudosa | Pide evaluar tronaduras y el sector marino, que no existen en el proyecto; la parte de receptores de fauna es válida. |
| I-8 | Se solicita al titular presentar la predicción de impactos sobre fauna que refleje el escenario más desfavorable, use máxima densidad/abundancia, cubra todas las especies, ambientes y fases, y defina umbrales. | acierto_r1 | R13 (parcial): rehacer la predicción de fauna con escenario más desfavorable. |
| I-9 | Se solicita al titular presentar las medidas de compensación de suelo que cubran toda la pérdida en clases II y III, con medidas permanentes, verificables y acordes a la superficie afectada. | dudosa | Pide compensar suelos de clase II y III; el área es clase VII-VIII y el PAS 160 cubre 55 m² de clase VIII. |
| I-10 | Se solicita al titular presentar transectos monumentados, planillas, estaciones evaluadas, estado fisiológico de ejemplares, listado de especies con densidad/ubicación y ejemplares singulares, así como el seguimiento post construcción. | acierto_r1 | R9 (parcial): transectos, planillas y ubicación de las especies; anticipa la crítica al método semicuantitativo (R2/R3). |
| I-11 | Se solicita al titular presentar los valores de caso base consistentes con los monitoreos y evaluar las medidas de mitigación de MPS considerando el aumento progresivo de emisiones. | anticipa_posterior | R3 pide la LB de calidad del aire y MPS (coincidencia débil); el caso base de MPS por sí solo es más de SEREMI Salud. |
| I-12 | Se solicita al titular presentar la metodología de semillas/germinación/sobrevivencia justificada, el trasplante por profesionales capacitados y el resguardo de especies en categoría con lugar georreferenciado y fotográfico. | valida_no_levantada | El trasplante de guayacán no tiene metodología de germinación ni profesionales (coincide con T58 de Claude). |
| I-13 | Se solicita al titular presentar medidas de exclusión de fauna excavadora/trepadora en instalaciones y residuos, cierre hermético, contención de tanques, destinos finales y revalorización de residuos. | valida_no_levantada | Exclusión de fauna en bodegas de residuos (débil); mezcla residuos y revalorización, que no son del SAG. |
| I-14 | Se solicita al titular indicar el medio verificable para controlar la velocidad máxima en caminos internos y las coordenadas UTM de los puntos donde se instalarán los letreros. | fuera_de_competencia | Control de velocidad presentado como medida de emisiones y vialidad, sin vínculo con fauna. |

## 5. Conclusiones

### Claude: qué detecta bien
- **Bloques de información verificable que faltan.** Detecta de forma completa 9 de las 15 filas: AI de suelo, flora y fauna con cartografía SIG (R5-R7); mapa SIG de UHS y CCU (R8); respaldo digital de las LB de flora y fauna (R9-R10); estacionalidad de la fauna, con la falta de anfibios (R11); reevaluación de C-FA-1 (R13); medidas y seguimiento de suelo y fauna, incluida la erosión (R15). Todo esto está en el checklist del perfil (ítems 3, 5, 6 y 7) y se puede comprobar en el texto.
- **Anticipa lo que el SAG pidió en las rondas 2 y 3.** Hay 11 temas y 32 observaciones de este tipo: PAS 146; pendientes y CCU según la Pauta SAG (Tabla 3-14); calicata 6 del PAS 160; «no provee servicios ecosistémicos»; método semicuantitativo de flora; Eriosyce y Pellaea sin cuantificar; curva de acumulación de especies; capacidad de acogida y equivalencia de la compensación; indicadores de la revegetación; riesgo de erosión.
- **Evidencia sólida.** Se verificaron 18 citas en `eia/` y todas existen. Solo 1 tema es dudoso (contingencias de fauna, sin el capítulo 8) y 2 caen fuera de competencia (IPT del PAS 160; mantención post-cierre).

### Claude: qué se le escapa
- **El marco del proyecto como modificación de un proyecto con RCA y con PdC (R1-R4, R12).** El SAG parte por la pregunta estructural: qué modifica este EIA de la fase de cierre aprobada por la RCA 242/2008, por qué la Tabla 1-2 trata la extracción y la vida útil, cómo se relaciona con el PdC de la SMA (RE 12/2019) y la reparación del bosque intervenido, y que las obras de cierre son la «fase de operación». Claude solo se acerca de lado (G1-4 detecta obras sin RCA; G1-28 pregunta por los compromisos de la RCA; T11 pide evaluar el cierre). Causas:
  1. **Falta en el perfil.** No tiene un ítem de «proyectos de modificación o cierre»; sus 10 proyectos fuente son sobre todo líneas de transmisión, eólicos y puertos.
  2. **Falta en el material.** El PdC no aparece en ningún archivo de `eia/`, así que R2 no se podía detectar sin el contexto del expediente.
  3. **Criterio propio del SAG.** En ronda 1 devuelve el EIA por «información confusa» antes de entrar en detalle.
- **El enfoque ecosistémico (R14).** Claude ve la relación entre bosque y fauna como un problema de sinergia y ponderación de C-FA-1, no como «el bosque de preservación es hábitat de fauna». El perfil no tiene ítem de hábitat ni de servicios ecosistémicos, aunque el SAG insiste en ello en R2 (servicios de apoyo, indicadores ecosistémicos).
- **Volumen y granularidad.** 135 observaciones (66 temas) frente a 15 filas reales. La mitad de los temas (34, 51,5 %) son válidos pero el SAG nunca los pidió: erratas, cifras de densidades, códigos de medidas, cercos, ruido sobre fauna, sitio prioritario. Hay mucha redundancia entre grupos: el ancho de los canales aparece en 6 observaciones de 4 grupos, el PAS 146 en 3 y el censo de guayacán en 3. Un pronunciamiento real de ronda 1 se centra en fallas estructurales y deja el detalle técnico para la Adenda.

### inkling
- **Cobertura baja (0,267).** No tiene ninguna fila completa: son 8 parciales y 7 no detectadas. Solo llega al nivel de la pregunta genérica del checklist (AI con SHP/KMZ, «todas las temporadas», medidas y predicción de fauna). No ve la descripción del proyecto, la LB de suelo (R8), la relación con la RCA ni el hábitat (R14).
- **Arrastra la plantilla del perfil sin filtrar por tipo de proyecto.** Habla de barotrauma y colisiones (I-2), tronaduras y sector marino (I-7), suelos de clase II-III (I-9), ordenanza municipal y lavado de camiones (I-5). El 21 % es dudoso, y en I-4 malinterpreta el EIA («solo campaña de invierno», cuando hubo dos de verano).
- **Causa probable.** Procesa el documento en 16 trozos sin una pasada de coherencia entre capítulos, y redacta las observaciones desde los ítems del perfil en vez de desde el texto del EIA.

### Recomendaciones
1. **Perfil: añadir un ítem «Proyectos de modificación, cierre y regularización».**
   - Pedir un cuadro por componente con lo aprobado (RCA vigentes), lo ejecutado y lo modificado.
   - Pedir qué cambia del plan de cierre aprobado y qué obras existen sin RCA.
   - Pedir la relación con un PdC o un proceso sancionatorio de la SMA y las exigencias de reparación.
   - Pedir el encuadre correcto de las fases: las obras de cierre más el seguimiento forman la fase de operación.
   - Ponerlo como **primera pregunta** del revisor de descripción del proyecto.
2. **Proceso: dar contexto del expediente.** Entregar las RCA previas, el estado en SNIFA (PdC, sanciones), la resolución de SERNAGEOMIN y el EIA completo. Aquí faltaban el texto del capítulo 3, el capítulo 8 de contingencias y el índice de PAS, por lo que las omisiones (PAS 146, contingencias) no se pudieron verificar.
3. **Proceso: agregar una etapa de consolidación después de los 5 grupos.**
   - Deduplicar las observaciones en temas.
   - Fusionar por componente al estilo del oficio (un párrafo para AI de suelo, flora y fauna; uno para la LB digital).
   - Priorizar lo estructural y dejar en un anexo el detalle numérico y las erratas.
   - Apuntar a 15-30 observaciones en ronda 1. Las «válidas no levantadas» no son ruido, pero diluyen el pronunciamiento.
4. **Perfil: incorporar el enfoque ecosistémico y los estándares propios del SAG que aparecieron en este caso.**
   - Pérdida de vegetación evaluada como hábitat de fauna.
   - Servicios ecosistémicos del suelo.
   - Indicadores ecosistémicos de revegetación y compensación.
   - Guía de compensación de biodiversidad.
   - Pauta de estudios de suelos SAG 2011 (rangos de pendiente y pedregosidad).
   - Metadatos mínimos de los SIG: georreferenciación, UHS, CCU, parámetro limitante y uso actual; para flora y fauna, ambiente, fecha, riqueza y abundancia.
   - Escenario más desfavorable para el número de ejemplares del PAS 146.
5. **inkling: filtrar y anclar.**
   - Filtrar los ítems del perfil por aplicabilidad al sector y tipo de proyecto (sin eólico, marino ni tronaduras en un cierre).
   - Exigir que cada omisión se verifique buscando en todo el documento.
   - Agregar una pasada de coherencia entre capítulos.
   - Descartar las observaciones cuya evidencia no contenga el defecto que se observa.
6. **Evaluación.** Las filas R5-R7 y R9-R10 dividen un mismo párrafo, y R4 es una aclaración. Conviene ponderar por solicitud única (sensibilidad: Claude 0,773; inkling 0,227) o marcar las aclaraciones para no premiar ni castigar dos veces el mismo hallazgo.
