# Evaluación: simulado de la DGA frente a la ronda 1 real

**Proyecto:** Optimización y Continuidad Operacional Minera Candelaria (expediente 2145805600)  
**Referencia:** ORD. N° 264, DGA Atacama, del 8 de junio de 2020, con 76 filas (R1 a R76) en `real/DGA_r1_filas.jsonl`.  
**Simulado:** `oficio_simulado.jsonl`, con 81 observaciones consolidadas (C1 a C81) a partir de 159 observaciones en bruto (`sim/verificado.jsonl`).  
**Rondas posteriores:** ORD. N° 746 de 2021 (R2, 33 obs.) y ORD. N° 253 de 2022 (R3; el texto se corta en la obs. 54).

## Métricas

| Métrica | Valor |
|---|---|
| n_real | 76 |
| n_sim | 81 |
| Completas / parciales / no | 39 / 29 / 8 |
| Cobertura ponderada | **70,4 %** |
| Precisión útil | **95,1 %** (acierto_r1 46, anticipa_posterior 6, valida_no_levantada 25) |
| Cobertura de las R sobre PAS (12 R) | 83,3 % (8 completas, 4 parciales) |
| R cubiertas gracias a figuras | 0 |
| Cobertura de las observaciones en bruto | Idéntica: 70,4 % (39/29/8) |

Clasificación de las C: acierto_r1 46, anticipa_posterior 6, valida_no_levantada 25, dudosa 3 y fuera_de_competencia 1.

**Sensibilidad:** 7 de los 46 aciertos (C1, C12, C26, C31, C35, C37 y C79) solo aportan coberturas parciales. Si se excluyen, la precisión útil baja a 86,4 %. Además, 17 aciertos anticipan peticiones de R2 o R3 (ver la tabla de C).

### Cobertura por tema

| Tema | n | Completas | Parciales | No | Cobertura pond. |
|---|---|---|---|---|---|
| T1 Abastecimiento, extracciones y balance hídrico | 7 | 7 | 0 | 0 | 100,0 % |
| T2 Descripción y configuración de obras | 5 | 1 | 4 | 0 | 60,0 % |
| T3 Infiltraciones, SCI y cierre | 8 | 5 | 3 | 0 | 81,2 % |
| T4 Fallas y modelo conceptual estructural | 6 | 6 | 0 | 0 | 100,0 % |
| T5 Información de pozos, niveles y calidad (línea base) | 12 | 3 | 7 | 2 | 54,2 % |
| T6 Predicción de impactos, modelo numérico y compensación | 5 | 3 | 2 | 0 | 80,0 % |
| T7 PAS 155, 156 y 157 | 12 | 8 | 4 | 0 | 83,3 % |
| T8 Umbrales e informe de seguimiento de calidad (Anexo A) | 10 | 0 | 5 | 5 | 25,0 % |
| T9 Plan de seguimiento: red, perfiles y reporte del SCI | 11 | 6 | 4 | 1 | 72,7 % |

### Aporte de figuras

Solo una observación en bruto, G4-6, cita un `fig_*.txt`: la leyenda del Piper con WB1 en `fig_Anexo_3_9_A_0_seia_p15.txt`. Se integró en C29 c), que no decide la cobertura de ninguna R. Ninguna R quedó cubierta gracias a figuras. Los hidrogramas que la DGA graficó por su cuenta, como los de And30, SP-12 y SP-11, provienen de planillas digitales que no están en `eia/` como texto.

### Calidad de la lista base (filas R)

- **R12 y R31** son la misma solicitud: plano del nuevo trazado de la ruta y de las líneas de transmisión sobre la hidrología. El oficio la repite en Descripción y en PAS, así que cuenta doble.
- **R23 y R24** se apoyan en un párrafo que el oficio repite casi literal (PZ-04/SP-12 y SP-11). Están bien separadas: El Bronce y El Buitre.
- **R35** es una concordancia de la DGA con la aplicabilidad del PAS 156, no una solicitud.
- **R53** mezcla la crítica de calibración del modelo numérico (residuales de 31 y −58 m, NRMSE de las sensibilidades, S2-TH-02, S1-TH-13A, SP-07, Domo y WM-13) con la solicitud de confirmar infiltraciones con pozos aluviales y modelar la zona no saturada. La crítica de calibración debería ser una fila propia.
- **Duplicados absorbidos:** redox e isótopos aparecen dos veces en el oficio (Anexo A 9-10 y la sección de seguimiento), pero solo tienen una fila cada uno (R64 y R65). Es razonable.
- **R76** junta el Plan de Alerta Temprana con el monitoreo de la zona no saturada y los umbrales saturada/no saturada.
- **R56 a R63** (Anexo A) observan el «Plan de Seguimiento de la Calidad del Agua Subterránea, abril 2019» (SMA-OS). Ese documento no está en `eia/`, así que el simulado no podía detectar estas filas.

## Mapeo R → simulado

En la columna «bruto», el estado y los ids corresponden a las observaciones en bruto de origen de las C que cubren cada R. Se revisó que la consolidación conservara el contenido. La única pérdida de matiz está en R16.

| R | N° | Resumen (real) | Consolidado | C | Bruto (ids) | Justificación |
|---|---|---|---|---|---|---|
| R1 | #1 | Completar Anexo 1.3 con archivo .kmz de configuración de obras sin/con proyecto | **parcial** | C1 | parcial: G1-17 | Débil: C1 pide cuadro sin/con proyecto de obras hídricas, no el .kmz de todas las obras; mismo objetivo de entender la configuración sin/con. |
| R2 | i | Presentar consumo total de agua industrial por actividad y fuente (fresca/recirculada) por años; extensible a sin proyecto | **completa** | C3 | completa: G1-3, G1-5, G6-25 | C3 a) pide consumos por proceso, humectación y construcción y fuentes (desalada, recuperada, pozos) por año, fase y caso aprobado/con Proyecto. |
| R3 | ii | Detallar caudales de aguas recuperadas/recirculadas, fuentes, obras de control de infiltraciones y pozos/drenes en Caso Base y con Proyecto | **completa** | C3, C6, C48 | completa: G1-3, G1-5, G1-13, G1-14, G3-18, G5-22, G6-10, G6-25 | C3 a) y C6 b) cuantifican aguas recuperadas/recirculadas por fuente (depósitos, drenaje de minas); C48 b) caudales por zanja, pique y túnel del SRI. |
| R4 | iii | Individualizar los pozos que se mantendrán operativos para suministrar agua | **completa** | C2 | completa: G1-1, G1-2 | C2 a) pide aclarar y catastrar los pozos del Sector 4 que se mantendrán operativos como respaldo. |
| R5 | iv | Ampliar caudal histórico y proyectado de extracción de aguas frescas de reposición | **completa** | C2 | completa: G1-1, G1-2 | C2 b) pide registros históricos de extracción y volumen anual y acumulado proyectado hasta 2040 y su efecto en el SHAC 4. |
| R6 | v | Realizar balance de agua de la faena minera | **completa** | C3 | completa: G1-3, G1-5, G6-25 | C3 pide un balance hídrico integral de la faena por año y fase. |
| R7 | #2 | Informar caudal histórico/actual aflorado en mina subterránea, proyecciones, túnel de recolección y caudales de infiltración | **completa** | C6, C48 | completa: G1-13, G1-14, G3-18, G5-22, G6-10 | C6 pide caudales medidos y proyectados de desaguado de rajos y mina subterránea distinguiendo agua natural de infiltración de relaves; C48 b) incluye el túnel. |
| R8 | #3 | Registro de extracciones por pozo desde 2013, complementar hasta actualidad, coordenadas y habilitación | **completa** | C2, C43 | completa: G1-1, G1-2, G5-14 | C2 a)-b) pide registros de extracción por pozo y coordenadas; C43 caudales de bombeo por pozo y período. No pide habilitación explícitamente. |
| R9 | #4 | Entregar mediciones que confirman descargas al cauce del río Copiapó desde la obtención de RCA N°133/2015 | **completa** | C4 | completa: G1-4 | C4 pide caudal y volumen restituidos al río Copiapó por el considerando 8.1.4 de la RCA 133/15 (desde 2019, no desde 2015). |
| R10 | #5 | Ubicar en mapa en planta mina subterránea actual y nuevas labores proyectadas | **parcial** | C41 | parcial: G3-1, G5-1, G5-2, G5-3, G6-5 | C41 c) pide el desarrollo tridimensional de labores subterráneas para el modelo; no un plano en planta con su relación a estructuras. |
| R11 | #6 | Mejorar escala gráficos, evolución infiltraciones ambos casos desde 2019, registro anual y plan de acciones en Adenda | **parcial** | C48, C74 | parcial: G1-14, G5-22, G6-10, G6-22 | Mismo problema (infiltraciones por la sobrecarga del DEB y capacidad del SRI): C48 pide curvas por etapa y peor escenario, C74 gatillos y acciones. No pide comparar sin/con proyecto en el mismo período ni el registro anual. |
| R12 | #7 | Plano escala nuevo trazado camino y líneas superpuesto con hidrología pdf/kmz; detalle de cruces | **parcial** | C62 | parcial: GPAS-10, GPAS-11 | C62 b) pide KMZ del trazado de la Ruta C-397 y sus cruces; omite las líneas de transmisión reubicadas, eje de la observación. |
| R13 | #8 | Descartar o confirmar fundadamente infiltraciones hacia sur del depósito de relaves Los Diques | **completa** | C23, C44 | completa: G3-6, G4-22, G4-24, G5-15, G6-6 | C23 b) pide demostrar cobertura bajo el muro sur de Los Diques y C44 b) contrastar trayectorias desde Los Diques hacia Nantoco. |
| R14 | #9 | Análisis estructural y rol hidrogeológico de fallas en rajo; evolución pit lake volumen y geoquímica | **completa** | C21, C45 | completa: G3-2, G3-4, G5-9, G5-17 | C21 b) pide caracterizar fallas y su efecto sobre infiltraciones y drenaje del rajo; C45 volumen y calidad de la laguna de rajo en cierre. |
| R15 | #10 | Informar periodo operación SCI durante cierre/postcierre y destino de aguas recolectadas (Los Diques y Candelaria) | **completa** | C72 | completa: G1-16, G5-21, G6-9, GPAS-25 | C72 d) pide el funcionamiento del SRI en cierre y postcierre, criterio de término y destino final de las aguas. |
| R16 | #11 | Informar manejo proyectado en cierre/postcierre de aguas de infiltración afloradas en mina subterránea | **parcial** | C6, C41 | parcial: G1-13, G3-1, G3-18, G5-1, G5-2, G5-3, G6-5 | Ninguna C pide el manejo de las aguas afloradas en la mina subterránea durante cierre; C6/C41 tratan desaguado por fase. El bruto G5-3 pedía 'drenaje en cada fase y su cierre' y la consolidación perdió 'y su cierre'. |
| R17 | #12 | Aclarar y corregir duración etapa cierre (5 años 2040-2045 vs 3 años 2040-2043) | **parcial** | C41 | parcial: G3-1, G5-1, G5-2, G5-3, G6-5 | C41 b) detecta otra incoherencia temporal entre descripción y modelo (término 2035 vs 2040), no la duración del cierre 2040-2045 vs 2040-2043. |
| R18 | #13 | Complementar Cap. 3.20 con impactos agua y seguimientos RCA; individualizar pozos y umbrales | **parcial** | C1, C25 | parcial: G1-17, G3-10, G3-14 | C1 pide RCA y medidas vigentes por obra hídrica y C25 un catastro maestro de pozos; ninguna sistematiza impactos y seguimientos por RCA con umbrales comprometidos. |
| R19 | #14 | Unificar figura y tabla con todos los pozos con información de niveles y calidad de agua | **completa** | C25 | completa: G3-10, G3-14 | C25 a) pide un catastro maestro georreferenciado único de pozos de línea base, modelo y seguimiento. |
| R20 | #15 | Completar archivo digital niveles Excel (WB1, WM6, WB2/WB3 y replicados) con datos hasta la fecha | **parcial** | C26, C29 | parcial: G3-11, G3-19, G4-3, G4-4, G4-5, G4-6, G4-7 | C26 aborda la replicación WB2/WB3 en pozos sustitutos y su continuidad; C29 a) pide actualizar datos; no se pide completar el Excel de niveles con todo el seguimiento a la fecha ni se detecta la falta de WB1/WM6. |
| R21 | #16 | Presentar registros históricos tabulados de niveles SP-12, PZ-04, PZ-01 | **no** | — | no: — | Ninguna C ni bruta menciona SP-12, PZ-04 o PZ-01. |
| R22 | #17 | Respaldar aseveración de no infiltración en depósitos de estériles; justificar ascensos de nivel | **completa** | C24, C49 | completa: G3-7, G3-8, G3-9, G5-23, G5-24 | C24 a)-b) cuestiona el ascenso de WM12 y el dato de WM16A considerando infiltraciones; C49 cuestiona la hipótesis de recarga nula de los depósitos de estériles. |
| R23 | #18 | Confirmar/descartar pluma de infiltración; construir y monitorear pozo en aluvial quebrada El Bronce y El Buitre | **parcial** | C23, C44, C78 | parcial: G3-6, G4-22, G4-24, G5-15, G6-6, G6-15 | Se duda de la eficacia de la contención en El Bronce (C23), de la conexión roca-aluvión (C44) y se pide ampliar la red (C78), pero no se detecta la pluma (And30, flujo pasante T2) ni se pide el pozo aluvial específico. |
| R24 | #19 | Confirmar/descartar justificadamente que la pluma no ingresa al sistema aluvial del río Copiapó vía quebrada El Buitre | **completa** | C44, C29 | completa: G4-3, G4-4, G4-5, G4-6, G4-22, G5-15, G6-6 | C44 b) pide contrastar trayectorias desde Candelaria hacia el valle por El Buitre y cuantificar aportes; C29 b) más control aguas abajo en El Buitre. |
| R25 | #20 | Entregar toda la información de pozo S1-TH-12; estimar comportamiento niveles con operación rajo La Española | **parcial** | C24, C30 | parcial: G3-7, G3-8, G3-9, G4-8, G4-9, G3-12 | C24 c) y C30 a) tratan S1-TH-12A y S1-TH-12/WM6 (coordenadas, identidad), no el descenso de 60 m ni su proyección con La Española. |
| R26 | #21 | Figura con trayectoria de quebradas y proyección de pozos de seguimiento RCA 133/2015 y demás pozos | **parcial** | C25 | parcial: G3-10, G3-14 | C25 pide catastro georreferenciado; no la figura de trayectoria de quebradas con los pozos proyectados. |
| R27 | #22 | Mejorar presentación e incluir hidrogramas de cada pozo por separado en anexo | **no** | — | no: — | No se piden hidrogramas por pozo. |
| R28 | #23 | Adjuntar en Adenda base de datos completa de calidad de aguas de todos los pozos | **parcial** | C31, C29 | parcial: G4-3, G4-4, G4-5, G4-6, G4-10, G4-11, G4-12, G4-16 | C31 d) pide base auditable de muestras y C29 representatividad espacial; no se detecta que solo 25 de 66 pozos con datos se analizaron ni se pide la base completa. |
| R29 | #24 | Entregar datos hidroquímicos PX-1, PX-4, PX-8 (2019, 1 muestra) en Adenda | **parcial** | C25, C29 | parcial: G3-10, G3-14, G4-3, G4-4, G4-5, G4-6 | C25 b) pide registros de nivel de PX-1 a PX-4 y C29 a) incorporar campañas 2019; no los datos hidroquímicos de PX-1, PX-4 y PX-8. |
| R30 | #25 | Acreditar cumplimiento PAS 155 y 157; presentar contenidos técnicos y formales; indicar contenido común | **completa** | C53 | completa: GPAS-1 | C53 pide distinguir los alcances de PAS 155/156/157, justificar el art. 294 del Código de Aguas y presentar contenidos técnicos y formales. |
| R31 | #26 | Plano nuevo trazado camino y líneas superpuesto con hidrología pdf/kmz; detalle de cruces | **parcial** | C62 | parcial: GPAS-10, GPAS-11 | Duplicado de R12 en la sección PAS; misma cobertura parcial (solo ruta, sin líneas de transmisión). |
| R32 | PAS155-a | Canal de Desvío no puede recibir flujos del DEB; solo aguas desviadas no contactadas | **completa** | C58, C57 | completa: G2-16, G2-19, GPAS-5, GPAS-6 | C58 afirma que no corresponde presumir no contactados los aportes de las cuencas 10 y 11 de El Buitre y pide separar las aguas de contacto. |
| R33 | PAS155-b | Reevaluar funcionalidad del canal ante falla por sobrepasado caudales (mediano plazo) | **completa** | C55, C61, C19, C75 | completa: G2-13, G6-23, GPAS-3, GPAS-9 | C61 objeta que la reparación posterior no acredita prevención ante desborde; C55 pide sensibilidad a crecidas mayores; C19 usa los eventos de 2015 y 2017. |
| R34 | PAS155-c | Plan de monitoreo post-cierre del canal de desvío conforme Ley 20.551 | **completa** | C60, C71 | completa: G2-20, GPAS-8, GPAS-24 | C60 c) pide seguimiento en cierre y postcierre mientras permanezcan las obras; C71 responsables de mantención después del cierre. |
| R35 | PAS156-a | Precisar aplicabilidad PAS 156 a habilitación de 7 alcantarillas | **completa** | C62 | completa: GPAS-10, GPAS-11 | Fila de concordancia (no es solicitud); C62 trata el mismo alcance de PAS 156 (7 alcantarillas y badén). |
| R36 | PAS156-b | Aclarar si el badén contempla obras civiles; si sí, PAS 156 | **completa** | C62 | completa: GPAS-10, GPAS-11 | C62 a) detecta el badén anunciado y no desarrollado y pide letras a) a e) si se ejecuta. |
| R37 | PAS156-c | Información detallada de obras complementarias a alcantarillas (cámara sedimentos, caminos, canal, cama enrocado) | **completa** | C63, C62 | completa: GPAS-10, GPAS-11, GPAS-12, GPAS-13 | C63 b) pide memoria de alcantarillas con cámaras, disipación y protección; C62 c) intervenciones adicionales y su PAS. |
| R38 | PAS156-d | Antecedentes de canales de desvío secundario (función, diseño, características) | **parcial** | C62 | parcial: GPAS-10, GPAS-11 | C62 b)-c) pide reconocer cauces artificiales y PAS de intervenciones adicionales, pero no identifica los canales de desvío secundario. |
| R39 | PAS156-e | Incluir únicamente antecedentes de obras que impliquen modificación de cauces naturales | **parcial** | C53, C62 | parcial: GPAS-1, GPAS-10, GPAS-11 | C53 delimita PAS 155/156/157 y C62 c) pide asignar intervenciones según su función; no pide depurar el anexo a solo obras en cauce. |
| R40 | PAS157-a | Antecedentes de comportamiento y dirección de flujos descargados; obras aguas abajo | **completa** | C66, C68 | completa: G2-18, GPAS-16, GPAS-17, GPAS-19, GPAS-22 | C66 c) pide niveles, velocidades e inundación en las descargas Norte y Sur con aporte natural aguas abajo; C68 a) diseño y alineamiento de descargas. |
| R41 | PAS157-b | Aclarar y detallar canales de desvío secundario a alcantarilla NC2 y SC3; contenidos técnicos si necesario | **parcial** | C63, C62 | parcial: GPAS-10, GPAS-11, GPAS-12, GPAS-13 | C63 a) caracteriza cauces NC2 y SC3 de las alcantarillas, no los canales de desvío secundario hacia ellas. |
| R42 | #27 | Incorporar rol hidrogeológico de fallas en Figura 4.4-61 | **completa** | C21, C44 | completa: G3-2, G3-4, G4-22, G5-9, G5-15, G6-6 | C21 b) pide evaluar el efecto de las estructuras sobre infiltraciones y C44 b) contrastar las realizaciones de seguimiento de partículas. |
| R43 | #28 | Predecir y evaluar impacto de construcción y operación del Rajo La Española | **completa** | C41, C52 | completa: G3-1, G5-1, G5-2, G5-3, G5-16, G6-4, G6-5 | C41 a) exige corregir la evaluación de impactos de La Española y C52 evaluar descensos fuera de La Española y su significancia. |
| R44 | #29 | Magnitud impacto = suma 7,315 l/s RCA + 0,8 l/s proyecto; relevante para medidas | **completa** | C51, C50 | completa: G5-4, G5-25, G6-2, G6-3 | C51 c), bajo el art. 11 ter, pide acreditar qué efectos cubren los 7,315 L/s y cuáles son adicionales. |
| R45 | #30 | Informar si fallas locales interceptan fallas distritales NE que conectan con sistema aluvial | **completa** | C21 | completa: G3-2, G3-4, G5-9 | C21 b) pide caracterizar fallas Lar, San Gregorio y Ojanco y sus intersecciones; 'la orientación subparalela al valle no acredita aislamiento'. |
| R46 | #31 | Informar rol hidrogeológico de fallas (conductoras o barrera) | **completa** | C21 | completa: G3-2, G3-4, G5-9 | C21 b) pide conductividad longitudinal y transversal de las fallas (rol conductor o barrera). |
| R47 | #32 | Acompañar perfil litológico y habilitación de pozos WM-17 y WM-18 en Adenda | **completa** | C23 | completa: G3-6, G4-24 | C23 a) pide cotas de fondo, intervalos ranurados, profundidad efectiva e integridad de WM17/WM18 para validar su representatividad. |
| R48 | #33 | Individualizar conductividad hidráulica por falla (Lar, San Gregorio, NE) | **completa** | C21 | completa: G3-2, G3-4, G5-9 | C21 b) pide K por falla y cuestiona los valores de Tabla 3.8-6. |
| R49 | #34 | Descartar infiltraciones a través de Falla San Gregorio hacia quebrada Nantoco | **completa** | C44, C21 | completa: G3-2, G3-4, G4-22, G5-9, G5-15, G6-6 | C44 b) pide contrastar trayectorias desde Los Diques hacia Nantoco y C21 b) el efecto de las fallas sobre infiltraciones. |
| R50 | #35 | Acompañar perfiles litológicos y habilitación de pozos LD, SI-TH, SP, PZ, H, LE Pozo K, Pozo D, pozo J, pozo Domo | **parcial** | C25, C30 | parcial: G3-10, G3-14, G4-8, G4-9 | C25 a) pide profundidad e intervalo captante de todos los pozos y C30 fichas de algunos; no se piden perfiles litológicos de las series LD, SI-TH, SP, PZ, H, K, D, J y Domo. |
| R51 | #36 | Aclarar configuración final cota Rajo La Española (720 msnm vs 90 msnm vs 450 msnm) | **completa** | C41 | completa: G3-1, G5-1, G5-2, G5-3, G6-5 | C41 a) detecta exactamente la incoherencia de cota de La Española (720 vs 90 m s.n.m., 200 vs 326 m) y pide la geometría definitiva. |
| R52 | #37 | Indicar a qué se refiere aseveración mediciones 2019; estimación aguas subterráneas afloradas en fondo rajo | **completa** | C25, C45 | completa: G3-10, G3-14, G5-17 | C25 b) cuestiona la representatividad de los niveles PX (2 vs 5 mediciones) y C45 la laguna en La Española. |
| R53 | #38 | Confirmar/descartar infiltraciones con pozos aluvial aguas abajo; incorporar zona no saturada si aplica | **parcial** | C37, C44, C78, C12 | parcial: G1-11, G3-3, G4-22, G5-6, G5-7, G5-15, G6-6, G6-15 | C37 cuestiona residuales de calibración y C44/C12 la conexión roca-aluvión; no se exige confirmar infiltraciones con pozos aluviales aguas abajo ni modelar la zona no saturada. |
| R54 | #39 | Medida compensación MC2 = 7,315 l/s + 0,8 l/s; reposición equivalente a todo caudal bombeado en drenes | **parcial** | C73, C51, C50 | parcial: G5-4, G5-25, G6-2, G6-3, G6-11, G6-12, G6-13 | C73 c) fija 7,315 L/s como mínimo, actualizable por el efecto total, y C51 c) pide distinguir lo adicional; falta exigir reponer todo el caudal aflorado en la mina. |
| R55 | #40 | Coordenadas exactas punto restitución, mapa, descripción sistema, indicador de éxito, extender post cierre | **completa** | C73 | completa: G6-11, G6-12, G6-13 | C73 a)-c) pide coordenadas UTM del punto de entrega, equivalencia considerando pérdidas, medición y eficacia, y extender MC2 a cierre y postcierre. |
| R56 | ANEXO A-1 | Presentar umbrales para todos los pozos comprometidos en RCA 133/2015 más pozos solicitados | **parcial** | C77 | parcial: G6-14 | C77 pide umbrales por punto; no exige cubrir todos los pozos de la RCA 133/2015 (el informe de umbrales de abril de 2019 no estaba en eia/). |
| R57 | ANEXO A-2 | Individualizar puntos que corresponden a agua superficial en red de monitoreo | **no** | — | no: — | Ninguna C trata la identificación de puntos superficiales en la red del informe de umbrales. |
| R58 | ANEXO A-3 | Incluir registro hidroquímico desde RCA 133/2015; adjuntar datos 2013-2014 pozos S1-TH-08A/08B/10; monitoreo actual | **parcial** | C77 | parcial: G6-14 | C77 pide umbrales con registros históricos; no fija período desde la RCA 133/2015 ni pide los datos 2013-2014 de S1-TH-08A/08B/10. |
| R59 | ANEXO A-4 | Aclarar y completar discrepancia 22 puntos vs 21/24 | **no** | — | no: — | El conteo de 22 vs 21/24 puntos del informe de umbrales no se detecta (documento ausente). |
| R60 | ANEXO A-5 | Justificar uso percentil 95 (recomiendan 90 si <60 datos) | **no** | — | no: — | El percentil 95 vs 90 no se detecta (documento ausente). |
| R61 | ANEXO A-6 | Aclarar rol percentil por grupo en activación; definir sectorización | **no** | — | no: — | El rol del percentil por grupo y la sectorización no se detectan. |
| R62 | ANEXO A-7 | Entregar compilado con datos utilizados para cálculo de umbrales | **parcial** | C77 | parcial: G6-14 | C77 pide 'entregar dicho respaldo' del informe de umbrales; no la reproducción de cálculos. |
| R63 | ANEXO A-8 | Aclarar si pH, CE, temperatura y OD se analizan en terreno | **no** | — | no: — | No se pregunta si pH, CE, T y OD se miden en terreno. |
| R64 | ANEXO A-9 | Incorporar nivel piezométrico y potencial de óxido reducción como parámetro complementario | **parcial** | C74, C80 | parcial: G6-18, G6-19, G6-20, G6-22 | C74 usa niveles y aparición de agua como gatillo y C80 pide medición continua de nivel; no se pide el potencial redox. |
| R65 | ANEXO A-10 | Incorporar monitoreo isótopos agua (18O, 2H) y azufre (34S/32S, 18OSO4/16O) | **parcial** | C44, C35 | parcial: G4-19, G4-20, G4-22, G5-15, G6-6 | C44 c) y C35 b) piden isótopos para discriminar orígenes en la caracterización, no como variables del plan de seguimiento. |
| R66 | #41 | Acompañar perfil litológico, habilitación y nivel de agua de todos los puntos de monitoreo | **parcial** | C25, C79 | parcial: G3-10, G3-14, G6-16, G6-17 | C25 y C79 piden fichas y ranurados de algunos o todos los pozos, sin exigir perfiles litológicos de todos los puntos del plan. |
| R67 | #42 | Individualizar pozos aguas abajo muros norte/sur Los Diques; incorporar al plan de seguimiento | **parcial** | C23 | parcial: G3-6, G4-24 | C23 b) pide cobertura aguas abajo del muro sur de Los Diques; no individualiza los 6+3 pozos de los muros ni pide incorporarlos. |
| R68 | #43 | Indicar metodología de muestreo para distinguir calidad hidroquímica aluvial vs rocoso (WM-10) | **completa** | C30 | completa: G4-8, G4-9 | C30 c) pide separar WM10, WM15 y WM16 por unidad y explicar el método de aislamiento de muestras. |
| R69 | #44 | Confirmar monitoreo WM-15A/16A/15B/16B; informar profundidad nivel agua WM-15B y WM-16B | **completa** | C30, C24 | completa: G3-7, G3-8, G3-9, G4-8, G4-9 | C30 c) separa WM15/WM16 por unidad y C24 b) verifica la identidad WM16A/WM16B. |
| R70 | #45 | Justificar muestreo hidroquímico y técnicas específicas para WM-17/18; incluir pozos | **parcial** | C23, C44 | parcial: G3-6, G4-22, G4-24, G5-15, G6-6 | C23 c) pide muestrear al aparecer agua y C44 c) trazadores; no cuestiona la necesidad del muestreo ni pide técnicas de origen para WM17/18. |
| R71 | #46 | Incorporar pozos PX-8 y H al plan de seguimiento y dar continuidad | **no** | — | no: — | PX-8 y H (CE > 9000 µS/cm) no se mencionan. |
| R72 | #47 | Incorporar reporte SCI: caudal bombeado semanal, nivel agua semanal, profundidad pit lake, caudal mina, eficiencia | **completa** | C80, C81, C74 | completa: G6-18, G6-19, G6-20, G6-21, G6-22 | C80 a) registro de caudales de captación y drenaje, C81 control de caudales, SRI y laguna en cierre y postcierre, y C74 caudales y niveles del SRI. |
| R73 | #48 | Estructurar plan de seguimiento según objetivos: pluma infiltración vs cono depresión | **parcial** | C78, C80 | parcial: G6-15, G6-18, G6-19, G6-20 | C78 pide criterios de ubicación y anticipación y C80 d) un cuadro por punto e indicador; no estructura el plan por objetivo (pluma vs cono). |
| R74 | #49 | Incorporar pozos: El Buitre (roca+aluvial), Nantoco (roca+aluvial)+San Gregorio, El Bronce NE, pozo K, La Española | **completa** | C78 | completa: G6-15 | C78 pide ampliar la red en La Española, Nantoco, El Buitre, Cordón El Bronce y el sistema aluvial, con unidad y ranurado. |
| R75 | #50 | Proponer umbrales analizando toda la información presentada en el EIA | **completa** | C77 | completa: G6-14 | C77 detecta que el Cap. 8 dice que no aplican límites y pide umbrales sustentados en registros históricos. |
| R76 | #51 | Proponer Plan de Alerta Temprana (PAT) en Adenda; monitoreo zona no saturada; umbrales saturada/no saturada | **completa** | C77 | completa: G6-14 | C77 pide un Plan de Alerta Temprana hidrogeológico con umbrales y acciones; omite el monitoreo de la zona no saturada. |

## Clasificación de las C

| C | Capítulo | Clase | Cubre / ronda posterior | Justificación |
|---|---|---|---|---|
| C1 | descripcion_proyecto | **acierto_r1** | R1, R18 | Cubre R1 (parcial), R18 (parcial) |
| C2 | descripcion_proyecto | **acierto_r1** | R4, R5, R8 | Cubre R4 (completa), R5 (completa), R8 (completa). También anticipa R2 obs. 1 y 26 (pozos del Sector 4: volumen, duración y puntos de extracción). |
| C3 | descripcion_proyecto | **acierto_r1** | R2, R3, R6 | Cubre R2 (completa), R3 (completa), R6 (completa). También anticipa R2 obs. 25 (registro de agua de humectación). |
| C4 | descripcion_proyecto | **acierto_r1** | R9 | Cubre R9 (completa) |
| C5 | descripcion_proyecto | **fuera_de_competencia** |  | Inconsistencia real (Cap. 1 §5.4.1.9.2: fosas sépticas retiradas por contratista; Anexo 9.5: fosas dren con infiltración), pero la disposición de aguas servidas es competencia de la SEREMI de Salud (PAS 138). [verificado: 5158_0000_MA_EIA_100_1 l.8078 y Anexo 9.5 (905) l.207] |
| C6 | descripcion_proyecto | **acierto_r1** | R3, R7, R16 | Cubre R3 (completa), R7 (completa), R16 (parcial) |
| C7 | descripcion_proyecto | **valida_no_levantada** |  | El Cap. 1 reconoce que las escorrentías del depósito durante la construcción no serán captadas por los canales y remite a un plan de manejo que no presenta. [citas literales verificadas] |
| C8 | descripcion_proyecto | **anticipa_posterior** | R3 obs. 39; R2 obs. 28 | Pide cuantificar las superficies del Sur-Sur y La Española que interceptan precipitación y escorrentía; la DGA exigió en R3 una metodología para restituir esos volúmenes y en R2 PAS para esas obras en cauce. |
| C9 | area_influencia | **valida_no_levantada** |  | El AI de hidrología se descarta por falta de escurrimiento permanente, y las áreas de cuenca no coinciden entre Cap. 2 (El Bronce 43,6 km², El Buitre 19,8 km²) y Tabla 4.4-93 (47,77 y 32,32 km²). [citas literales verificadas] |
| C10 | area_influencia | **valida_no_levantada** |  | El AI de calidad se iguala al límite del modelo numérico y omite las escorrentías de contacto del DEB (cuencas 10 y 11); se relaciona con R32. [citas literales verificadas] |
| C11 | area_influencia | **dudosa** |  | La infiltración de efluente tratado en el Área Puerto es real (Anexo 9.5), pero es de baja relevancia hídrica y competencia principal de la SEREMI de Salud. [citas literales verificadas] |
| C12 | area_influencia | **acierto_r1** | R53 | Cubre R53 (parcial) |
| C13 | area_influencia | **valida_no_levantada** |  | El acueducto tiene 3 puntos de drenaje de emergencia y aumenta su caudal a 570 L/s, pero las obras lineales se excluyen del AI hídrico. [citas literales verificadas] |
| C14 | linea_base | **valida_no_levantada** |  | La morfometría usa ASTER GDEM 2011 y la fuente EIA 2030 para cuencas 'altamente intervenidas'; es de competencia DGA y relevancia moderada. [citas literales verificadas] |
| C15 | linea_base | **dudosa** |  | Fusionar Dispatch y El Bronce (<1,4 km) es práctica habitual; observación de bajo valor para la DGA. [citas literales verificadas] |
| C16 | linea_base | **valida_no_levantada** |  | Verificado: Hidrología §3.7 dice 'durante 2018 no se registraron precipitaciones' en Puerto y la Tabla II.4 de Clima registra 2,5 mm con 99,9% de datos válidos. Error real y menor. [verificado: Cap 3.7 l.1940; Cap 3.1 Tabla II.4 l.623] |
| C17 | linea_base | **valida_no_levantada** |  | Se elige LogPearson III con estadístico 1,44 frente a Pearson III con 0,33, y P50 distinto según la estación patrón (8,22 vs 9,56 mm). [citas literales verificadas] |
| C18 | linea_base | **valida_no_levantada** |  | La escorrentía se estima con el coeficiente 0,03 de la cuenca del Salado y precipitación uniforme de El Bronce para tres cuencas. [citas literales verificadas] |
| C19 | linea_base | **acierto_r1** | R33 | Cubre R33 (completa) |
| C20 | linea_base | **valida_no_levantada** |  | El Cap. 3.9 caracteriza exclusivamente aguas subterráneas; no hay caracterización de escorrentías intermitentes. [citas literales verificadas] |
| C21 | linea_base | **acierto_r1** | R14, R42, R45, R46, R48, R49 | Cubre R14 (completa), R42 (completa), R45 (completa), R46 (completa), R48 (completa), R49 (completa) |
| C22 | linea_base | **valida_no_levantada** |  | Verificado: en el Anexo 3.8.A, LD-022 tiene cota de terreno 542,80 y cota collar 702,81 (fuente ASTER-GDEM), una diferencia de 160 m. [verificado: Anexo 3.8.A l.21] |
| C23 | linea_base | **acierto_r1** | R13, R23, R47, R67, R70 | Cubre R13 (completa), R23 (parcial), R47 (completa), R67 (parcial), R70 (parcial). También anticipa R3 obs. 21 (estado constructivo de WM17/WM18, profundidad de fondo). |
| C24 | linea_base | **acierto_r1** | R22, R25, R69 | Cubre R22 (completa), R25 (parcial), R69 (completa) |
| C25 | linea_base | **acierto_r1** | R18, R19, R26, R29, R50, R52, R66 | Cubre R18 (parcial), R19 (completa), R26 (parcial), R29 (parcial), R50 (parcial), R52 (completa), R66 (parcial). También anticipa R3 obs. 48 ii (KMZ unificado de puntos de monitoreo). |
| C26 | linea_base | **acierto_r1** | R20 | Cubre R20 (parcial) |
| C27 | linea_base | **valida_no_levantada** |  | Verificado: el texto asigna Ss 10⁻⁶ 1/m a UH-R2 y la Tabla 3.8-9 da un rango de 10⁻⁵ a 10⁻³; además §3.8.4.6.3 dice primero que no hay información empírica y luego que 'existe suficiente información'. [verificado: Cap 3.8 l.2124, 2158, 2025, 2075] |
| C28 | linea_base | **valida_no_levantada** |  | Rangos de K de UH-A1 de 8–89 y 14–300 m/d frente a 10–58 m/d adoptado y 30 m/d representativo, sin criterio explícito. [citas literales verificadas] |
| C29 | linea_base | **acierto_r1** | R20, R24, R28, R29 | Cubre R20 (parcial), R24 (completa), R28 (parcial), R29 (parcial). También anticipa R3 obs. 21 iii (pozo aluvial aguas abajo de WM-11, cerca del pozo Domo). |
| C30 | linea_base | **acierto_r1** | R25, R50, R68, R69 | Cubre R25 (parcial), R50 (parcial), R68 (completa), R69 (completa) |
| C31 | linea_base | **acierto_r1** | R28 | Cubre R28 (parcial) |
| C32 | linea_base | **anticipa_posterior** | R2 obs. 10, 11 y 23 | Pide trazabilidad de los registros químicos (certificados, metodología de purga y estabilización); en R2 la DGA objetó datos in situ no trazables y pidió registro de purga. |
| C33 | linea_base | **valida_no_levantada** |  | Verificado: la línea base usa 20 parámetros cuando CCMC cuenta con hasta 92 (Cap. 3.9 l.416 y l.463). [verificado: Cap 3.9 l.416, 463] |
| C34 | linea_base | **valida_no_levantada** |  | Verificado: P75 de CE aluvial de 2.090 µS/cm en el Cap. 4 frente a 2.290 µS/cm en la Tabla 3.9.17. [verificado: Cap 4 l.7087; Cap 3.9 l.4211] |
| C35 | linea_base | **acierto_r1** | R65 | Cubre R65 (parcial) |
| C36 | linea_base | **valida_no_levantada** |  | El Anexo 4.4.B estima niveles de preminado de 1993 a partir de niveles posteriores; es una hipótesis de calibración discutible. [citas literales verificadas] |
| C37 | linea_base | **acierto_r1** | R53 | Cubre R53 (parcial) |
| C38 | linea_base | **valida_no_levantada** |  | Verificado: el cambio de almacenamiento 1993–2011 es 288 L/s en una tabla y 432 L/s en otra del Anexo 4.4.A; la descarga lateral es 363 L/s simulada frente a 169 L/s conceptual. [verificado: Anexo 4.4.A l.4883, 5558; Anexo 4.4.B] |
| C39 | prediccion_impactos | **anticipa_posterior** | R2 obs. 28; R3 obs. 39 | Exige evaluar la intercepción de áreas tributarias por rajos y depósitos; la DGA exigió después PAS 156/157 para esas obras en cauce y la restitución de los volúmenes interceptados. |
| C40 | prediccion_impactos | **valida_no_levantada** |  | Verificado: recarga aluvial fija de 480 L/s para 2019–2240 (Anexo 4.4.C, Tabla 5-2), sin escenarios secos. [verificado: Anexo 4.4.C l.716] |
| C41 | prediccion_impactos | **acierto_r1** | R10, R16, R17, R43, R51 | Cubre R10 (parcial), R16 (parcial), R17 (parcial), R43 (completa), R51 (completa). También anticipa R2 obs. 4 y 8 (labores subterráneas 2040 en el modelo y figuras de su evolución). |
| C42 | prediccion_impactos | **valida_no_levantada** |  | Verificado: recarga lateral sur constante de 380 L/s y nivel fijo de 326 m s.n.m. hasta 2240, mientras el modelo conceptual da 0–10 L/s en 2017. [verificado: Anexo 4.4.C l.692, 738; Anexo 4.4.A l.4550] |
| C43 | prediccion_impactos | **acierto_r1** | R8 | Cubre R8 (completa) |
| C44 | prediccion_impactos | **acierto_r1** | R13, R23, R24, R42, R49, R53, R65, R70 | Cubre R13 (completa), R23 (parcial), R24 (completa), R42 (completa), R49 (completa), R53 (parcial), R65 (parcial), R70 (parcial) |
| C45 | prediccion_impactos | **acierto_r1** | R14, R52 | Cubre R14 (completa), R52 (completa). También anticipa R2 obs. 6 y 7; R3 obs. 5 (modelación del pit lake). |
| C46 | prediccion_impactos | **anticipa_posterior** | R2 obs. 6 | Pide un modelo de transporte de solutos que incluya la laguna de rajo; en R2 la DGA pidió modelar las infiltraciones al rajo y la calidad del pit lake. |
| C47 | prediccion_impactos | **valida_no_levantada** |  | Verificado: drenes basales de 285 L/s simulados frente a ~100 L/s observados y 640 frente a 600 Mton entre anexos. [verificado: Apéndice 4.4.C.1 l.252-253] |
| C48 | prediccion_impactos | **acierto_r1** | R3, R7, R11 | Cubre R3 (completa), R7 (completa), R11 (parcial). También anticipa R2 obs. 5 (extender la simulación de infiltraciones El Buitre/DR Candelaria a postcierre). |
| C49 | prediccion_impactos | **acierto_r1** | R22 | Cubre R22 (completa) |
| C50 | prediccion_impactos | **acierto_r1** | R44, R54 | Cubre R44 (completa), R54 (parcial) |
| C51 | art11 | **acierto_r1** | R44, R54 | Cubre R44 (completa), R54 (parcial) |
| C52 | art11 | **acierto_r1** | R43 | Cubre R43 (completa) |
| C53 | pas | **acierto_r1** | R30, R39 | Cubre R30 (completa), R39 (parcial). También anticipa R2 obs. 31 a-b (canal de desvío, alcantarillas y canales secundarios como un solo sistema PAS 155). |
| C54 | pas | **valida_no_levantada** |  | El propio Anexo 9.11 admite que las distribuciones 'no logran representar bien' los datos y que los valores de 1 h 'parecen bajos'. [citas literales verificadas] |
| C55 | pas | **acierto_r1** | R33 | Cubre R33 (completa) |
| C56 | pas | **valida_no_levantada** |  | Verificado: el Q200 de las subcuencas 8 y 9 está invertido entre la Tabla 2.2-6 (1,6 y 7,1) y la Tabla 2.2-9 (7,1 y 1,6) del Anexo 9.11; el total del canal no cambia, pero sí las secciones intermedias. [verificado: Anexo 9.11 l.787, 958-959] |
| C57 | pas | **acierto_r1** | R32 | Cubre R32 (completa) |
| C58 | pas | **acierto_r1** | R32 | Cubre R32 (completa). También anticipa R2 obs. 31 e; R3 obs. 30 (no usar material minero en las obras de desvío). |
| C59 | pas | **valida_no_levantada** |  | El PAS 155 describe un horizonte somero fracturado sin ensayos de permeabilidad del trazado (guía PAS 155 b.2/b.4). [citas literales verificadas] |
| C60 | pas | **acierto_r1** | R34 | Cubre R34 (completa) |
| C61 | pas | **acierto_r1** | R33 | Cubre R33 (completa) |
| C62 | pas | **acierto_r1** | R12, R31, R35, R36, R37, R38, R39, R41 | Cubre R12 (parcial), R31 (parcial), R35 (completa), R36 (completa), R37 (completa), R38 (parcial), R39 (parcial), R41 (parcial) |
| C63 | pas | **acierto_r1** | R37, R41 | Cubre R37 (completa), R41 (parcial) |
| C64 | pas | **dudosa** |  | El Anexo 9.12 sí da un plazo (≈1 año, solo en periodos sin escurrimiento); pedir un cronograma mensual por cruce es excesivo. [citas literales verificadas] |
| C65 | pas | **anticipa_posterior** | R3 obs. 33 | El argumento 'la intermitencia no exime de acreditar el seguimiento' coincide con la objeción de la DGA en R3 al PAS 156 (obras mineras). |
| C66 | pas | **acierto_r1** | R40 | Cubre R40 (completa) |
| C67 | pas | **valida_no_levantada** |  | Los coeficientes de Manning de 0,15–0,28 (Jarrett) y la altura normal como condición de borde en el Apéndice 9.13-2 son discutibles. [citas literales verificadas] |
| C68 | pas | **acierto_r1** | R40 | Cubre R40 (completa) |
| C69 | pas | **valida_no_levantada** |  | El propio Apéndice 9.13-2 reconoce granulometría no representativa y que se requieren investigaciones de sitio. [citas literales verificadas] |
| C70 | pas | **valida_no_levantada** |  | El Anexo 9.13 declara que 'no se considera medidas para minimizar efectos sobre calidad de las aguas'. [citas literales verificadas] |
| C71 | pas | **acierto_r1** | R34 | Cubre R34 (completa). También anticipa R3 obs. 31 (mantención de las obras de desvío después del cierre). |
| C72 | pas | **acierto_r1** | R15 | Cubre R15 (completa). También anticipa R3 obs. 10 (SCI en cierre hasta caudal < 10 L/s). |
| C73 | medidas | **acierto_r1** | R54, R55 | Cubre R54 (parcial), R55 (completa). También anticipa R2 obs. 27; R3 obs. 43-45 (control, coordenadas y reporte de MC2). |
| C74 | contingencias | **acierto_r1** | R11, R64, R72 | Cubre R11 (parcial), R64 (parcial), R72 (completa). También anticipa R2 obs. 24 (contingencias de infiltración hasta cierre y postcierre). |
| C75 | contingencias | **acierto_r1** | R33 | Cubre R33 (completa) |
| C76 | contingencias | **anticipa_posterior** | R2 obs. 24 | Pide extender el plan de contingencia por derrames e infiltración hacia aguas; en R2 la DGA pidió extender el plan de contingencia de derrames e infiltraciones a cierre y postcierre. |
| C77 | seguimiento | **acierto_r1** | R56, R58, R62, R75, R76 | Cubre R56 (parcial), R58 (parcial), R62 (parcial), R75 (completa), R76 (completa) |
| C78 | seguimiento | **acierto_r1** | R23, R53, R73, R74 | Cubre R23 (parcial), R53 (parcial), R73 (parcial), R74 (completa) |
| C79 | seguimiento | **acierto_r1** | R66 | Cubre R66 (parcial). También anticipa R3 obs. 23-24 (perfiles de pozos del PSA). |
| C80 | seguimiento | **acierto_r1** | R64, R72, R73 | Cubre R64 (parcial), R72 (completa), R73 (parcial). También anticipa R3 obs. 22 (medición continua de nivel con verificación manual). |
| C81 | seguimiento | **acierto_r1** | R72 | Cubre R72 (completa). También anticipa R2 obs. 7 y 17; R3 obs. 40-41 (monitoreo de cierre y postcierre). |

### Verificación de las válidas no levantadas

Todas las citas de las 25 C válidas no levantadas aparecen literalmente en `eia/`, comparadas con espacios normalizados. En 10 de ellas se leyó además el contexto para confirmar que el problema es real:

- **C16:** Puerto 2018 aparece «sin precipitaciones» en §3.7 y con 2,5 mm en la Tabla II.4.
- **C22:** LD-022 tiene cota de terreno 542,80 y cota collar 702,81.
- **C27:** UH-R2 tiene Ss 10⁻⁶ frente al rango de 10⁻⁵ a 10⁻³, y el texto se contradice sobre si hay información empírica.
- **C33:** la línea base usa 20 parámetros de los 92 disponibles.
- **C34:** el P75 de CE es 2.090 en el Cap. 4 frente a 2.290 en la Tabla 3.9.17.
- **C38:** la variación de almacenamiento 1993–2011 es 288 en una tabla y 432 L/s en otra.
- **C40:** la recarga aluvial es fija en 480 L/s para 2019–2240.
- **C42:** el borde es de 380 L/s constante, mientras el modelo conceptual da 0–10 L/s en 2017.
- **C47:** los drenes dan 285 L/s simulados frente a ~100 observados.
- **C56:** el Q200 de las subcuencas 8 y 9 está invertido entre las Tablas 2.2-6 y 2.2-9.

También se verificó C5: la inconsistencia es real, pero queda fuera de la competencia de la DGA. Las 25 son reales. Varias son de baja prioridad para la DGA, como C14 a C18 y C54 (series meteorológicas e hidrología estadística), y la DGA no las pidió en ninguna ronda.

## Conclusiones

1. **Detecta bien la hidrogeología estructural, el balance hídrico y las incoherencias documentales.** Fallas (T4) y abastecimiento y balance (T1) tienen 100 % de cobertura. Hay aciertos casi literales:
   - la cota de La Española, 720 frente a 90 m s.n.m. (R51 con C41);
   - las intersecciones de las fallas Lar y San Gregorio (R45 con C21);
   - la separación de muestras aluviales y rocosas de WM-10 (R68 con C30);
   - el badén anunciado y no desarrollado (R36 con C62);
   - las cuencas 10 y 11 del depósito El Buitre que llegan al canal (R32 con C58);
   - el art. 11 ter y la suma 7,315 + 0,8 L/s (R44 con C51);
   - el detalle de reposición de MC2 y su extensión al postcierre (R55 con C73).
   Los PAS 155, 156 y 157 alcanzan 83 % de cobertura.
2. **Lo que se le escapa tiene causas identificables:**
   - **Documento externo ausente.** El 25 % de cobertura del Anexo A y 5 de las 8 R sin cubrir se deben a que el informe de umbrales de abril de 2019 (SMA-OS) no estaba en el material.
   - **Análisis propio de series.** La DGA graficó planillas digitales (And30, SP-12, SP-11, flujo pasante T2/T3) para inferir una pluma de infiltración no contenida en El Bronce y El Buitre. El simulado no detecta esa pluma: solo duda de la contención (R23 parcial) y no pide los registros de SP-12, PZ-04 ni PZ-01 (R21 sin cubrir).
   - **Peticiones de forma.** No pide el .kmz general, hidrogramas por pozo, la figura de quebradas con los pozos ni los perfiles litológicos de todas las series.
   - **Líneas de transmisión.** No las revisa (R12 y R31 parciales), y ese tema terminó siendo un PAS 156 complementario en R2 y R3.
3. **La consolidación no perdió aciertos.** Se integraron 157 de 159 observaciones en bruto, y las descartadas (G3-12 y G4-21) no cambian ninguna cobertura. La cobertura en bruto es idéntica (70,4 %). La única pérdida de matiz es el «y su cierre» de G5-3 sobre el drenaje de la mina subterránea, que habría reforzado R16. Agrupar en literales a)–d) mantuvo los detalles.
4. **La precisión es alta (95 %, o 86 % con criterio estricto), pero el estilo difiere del de la DGA real.** El simulado actúa como auditor de consistencia documental y la DGA como hidrogeólogo con datos propios.
   - Las 25 válidas no levantadas son reales y verificables, aunque muchas son de prioridad baja para la DGA, como la estadística meteorológica (C15 a C18).
   - El valor anticipatorio es notable: 6 C clasificadas como anticipa_posterior y 17 aciertos que además anticipan R2 o R3. Por ejemplo:
     - la integridad y profundidad de fondo de WM17 y WM18 (C23, en R3-21);
     - un pozo aluvial aguas abajo de WM-11 junto al pozo Domo (C29 b, en R3-21 iii);
     - la medición continua de nivel con verificación manual (C80, en R3-22);
     - no usar estéril en las obras de desvío (C58, en R2-31 e y R3-30);
     - el canal, las alcantarillas y los canales secundarios como un solo sistema PAS 155 (C53, en R2-31).
5. **Recomendaciones:**
   - Incorporar al material los documentos externos que el EIA o el organismo citan (informes de umbrales y planes de seguimiento en la SMA) y las planillas digitales de niveles y calidad (Anexos 3.8.B y 3.9.B) como tablas.
   - Agregar al perfil DGA una regla de análisis de tendencias: buscar ascensos de nivel cerca de depósitos y contrastarlos con el flujo pasante modelado para detectar plumas.
   - Agregar una regla para obras lineales nuevas (líneas de transmisión, caminos, accesos) superpuestas a la red de drenaje: verificar cruces de cauce y aplicabilidad de los PAS 156 y 157.
   - Agregar una lista de peticiones de forma típicas de la DGA: .kmz sin/con proyecto, hidrogramas individuales, perfiles litológicos y de habilitación de todo pozo citado, y coherencia de la duración de las fases entre capítulos y modelos.
   - Bajar la prioridad o el volumen de las observaciones de estadística meteorológica.
   - En la consolidación, conservar los calificativos de fase (cierre y postcierre).

