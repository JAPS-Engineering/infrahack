# Taxonomía de observaciones ICSARA

Valores fijos para clasificar cada observación. Se usan **exactamente** estas claves (minúsculas, sin tildes). Si nada calza, usar `otro` y explicar en `nota`.

## capitulo_icsara
Capítulo del ICSARA (estructura estándar de un EIA) al que corresponde la observación. Si el oficio usa su propia numeración, mapear por contenido.

| clave | capítulo |
|---|---|
| `descripcion_proyecto` | 1. Descripción del proyecto (partes, obras, acciones, insumos, emisiones, residuos, cronograma, tipología de ingreso) |
| `area_influencia` | Determinación y justificación del área de influencia |
| `linea_base` | Línea de base (cualquier componente) |
| `normativa` | Plan de cumplimiento de la legislación ambiental aplicable (normas) |
| `pas` | Permisos ambientales sectoriales (PAS) |
| `art11` | Efectos, características o circunstancias del art. 11 Ley 19.300 |
| `prediccion_impactos` | Predicción y evaluación de impactos |
| `medidas` | Plan de medidas de mitigación, reparación y compensación |
| `contingencias` | Plan de prevención de contingencias y emergencias |
| `seguimiento` | Plan de seguimiento de variables ambientales |
| `compromisos_voluntarios` | Compromisos ambientales voluntarios |
| `ppdr` | Relación con políticas, planes y programas de desarrollo regional / comunal (IPT) |
| `participacion_consulta` | Participación ciudadana, consulta indígena, reuniones art. 86 |
| `ficha_resumen` | Ficha resumen |
| `otro` | Otro / forma / anexos / cartografía general |

## componente
Componente o tema ambiental principal.

| clave | incluye |
|---|---|
| `hidrogeologia` | Agua subterránea, acuíferos, modelo hidrogeológico, descensos, derechos de agua |
| `aguas_superficiales` | Cauces, vegas, bofedales (en lo hídrico), hidrología, crecidas, calidad de aguas superficiales |
| `calidad_aire` | Emisiones atmosféricas, MP, gases, modelación de dispersión, olores |
| `ruido_vibraciones` | Ruido, vibraciones, tronaduras |
| `flora_vegetacion` | Flora, vegetación, formaciones xerofíticas, especies en categoría, CONAF |
| `fauna` | Fauna terrestre, especies en categoría, rescate y relocalización |
| `ecosistemas_acuaticos` | Biota acuática continental, humedales (en lo biótico), limnología |
| `medio_marino` | Medio marino, oceanografía, biota marina, captación y descarga en el mar, concesión marítima |
| `suelo` | Suelo, uso agrícola, erosión |
| `geologia_geomorfologia` | Geología, geomorfología, estabilidad, depósitos, relaves, botaderos, cierre |
| `riesgos_naturales` | Riesgos naturales y antrópicos (aluviones, sismos, tsunami, remoción en masa) |
| `paisaje` | Paisaje, valor turístico |
| `luminosidad` | Contaminación lumínica, cielos nocturnos, observatorios astronómicos (DS 1/2022) |
| `arqueologia_patrimonio` | Patrimonio arqueológico, histórico, cultural, monumentos nacionales |
| `paleontologia` | Patrimonio paleontológico |
| `medio_humano` | Dimensiones socioeconómicas, sistemas de vida, reasentamiento, empleo, salud de la población |
| `pueblos_indigenas` | GHPPI, comunidades indígenas, consulta indígena, susceptibilidad de afectación |
| `vialidad_transporte` | Caminos públicos, tránsito, accesos, atraviesos, paralelismos |
| `residuos_sustancias` | Residuos sólidos, peligrosos, RILes, aguas servidas, sustancias peligrosas |
| `energia_cambio_climatico` | Energía, GEI, eficiencia, cambio climático |
| `ordenamiento_territorial` | IPT, uso de suelo urbano, áreas protegidas, zonificación |
| `areas_protegidas` | SNASPE, sitios prioritarios, humedales protegidos |
| `general` | Descripción general, tipología, cronograma, obras sin componente específico |
| `otro` | Otro |

## tipo_solicitud
Qué pide la observación (elegir la principal).

| clave | significado |
|---|---|
| `aclarar` | Explicar o precisar algo ya presentado |
| `rectificar` | Corregir un error, inconsistencia o dato |
| `ampliar` | Completar o detallar información insuficiente |
| `nueva_informacion` | Presentar estudios, campañas, modelaciones o datos que no estaban |
| `metodologia` | Justificar o cambiar la metodología, el área de muestreo o los supuestos |
| `medida_compromiso` | Proponer o modificar medidas, compromisos, seguimiento o condiciones |
| `pas_requisitos` | Completar requisitos y contenidos técnicos de un PAS |
| `normativa` | Acreditar el cumplimiento de una norma |
| `otro` | Otro |

## tipo_observante (solo PAC)
`persona_natural`, `organizacion_social`, `comunidad_indigena`, `municipio_autoridad`, `empresa`, `otro`.

## organismo_norm
Nombre corto del organismo, sin región: `SAG`, `DGA`, `CONAF`, `CMN`, `SERNAGEOMIN`, `SEREMI Salud`, `SEREMI MMA`, `SEREMI MINVU`, `SEREMI MOP`, `SEREMI Energia`, `SEREMI Agricultura`, `SEREMI Desarrollo Social`, `SEREMI Transportes`, `DOH`, `Vialidad`, `CONADI`, `SUBPESCA`, `DIRECTEMAR`, `GORE`, `Municipalidad`, `SERNAPESCA`, `SISS`, `SEC`, `SERNATUR`, `CONAF`, `MINVU`, `SEA` (observaciones propias del ICSARA), `PAC`.
