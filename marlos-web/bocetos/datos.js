/* Datos de los bocetos. Proyecto, documentos, relaciones y organismos: reales, de
   salida/marlos/seia-2149563100/. Problemas: ejemplo ilustrativo tomado de oficios reales
   (data/obs/2149563100/r1_*.jsonl) con citas literales buscadas en el texto del EIA. */
window.PROYECTO = {
  nombre: 'Cierre Operacional Mina Cardenilla', expediente: '2149563100', region: 'Región de Valparaíso',
  comuna: 'Catemu', sector: 'Minería', tipologia: 'i1',
  titular: 'Sociedad de Exploración y Desarrollo Minero EXPLODESA', presentacion: 'EIA', ciego: true,
  documentos: 30, faltantes: 15, paginas: 669, enlaces: 93, sugeridos: 12,
  pas: ['136', '137', '140', '142', '150', '157', '160']
};

/* color, sigla corta para la burbuja y nombre largo */
window.ORG = {
  'SAG': { c: 'var(--o-sag)', b: 'SAG', n: 'Servicio Agrícola y Ganadero' },
  'SERNAGEOMIN': { c: 'var(--o-sernageomin)', b: 'SNGM', n: 'SERNAGEOMIN, Zona Central' },
  'SEREMI Salud': { c: 'var(--o-salud)', b: 'Salud', n: 'SEREMI de Salud' },
  'DGA': { c: 'var(--o-dga)', b: 'DGA', n: 'Dirección General de Aguas' },
  'GORE': { c: 'var(--o-gore)', b: 'GORE', n: 'Gobierno Regional' },
  'Municipalidad': { c: 'var(--o-muni)', b: 'Muni', n: 'Municipalidad de Catemu' },
  'SEREMI MMA': { c: 'var(--o-mma)', b: 'MMA', n: 'SEREMI del Medio Ambiente' },
  'CMN': { c: 'var(--o-cmn)', b: 'CMN', n: 'Consejo de Monumentos Nacionales' },
  'CONAF': { c: 'var(--o-conaf)', b: 'CONAF', n: 'Corporación Nacional Forestal' },
  'SEREMI MINVU': { c: 'var(--o-minvu)', b: 'MINVU', n: 'SEREMI de Vivienda y Urbanismo' },
  'SEREMI Agricultura': { c: 'var(--o-agri)', b: 'Agri', n: 'SEREMI de Agricultura' },
  'SEREMI MOP': { c: 'var(--o-mop)', b: 'MOP', n: 'SEREMI de Obras Públicas' },
  'SEREMI Transportes': { c: 'var(--o-transportes)', b: 'Transp', n: 'SEREMI de Transportes' },
  'DOH': { c: 'var(--o-doh)', b: 'DOH', n: 'Dirección de Obras Hidráulicas' },
  'SUBPESCA': { c: '#4B5D73', b: 'SSPA', n: 'Subsecretaría de Pesca' },
  'CONADI': { c: 'var(--o-conadi)', b: 'CONADI', n: 'CONADI' },
  'SEREMI Desarrollo Social': { c: '#62566E', b: 'MDS', n: 'SEREMI de Desarrollo Social' },
  'Vialidad': { c: '#4F5B66', b: 'Vial', n: 'Dirección de Vialidad' },
  'SEREMI Energia': { c: '#6E5A2E', b: 'Energ', n: 'SEREMI de Energía' },
  'DIRECTEMAR': { c: '#33566E', b: 'DTMR', n: 'DIRECTEMAR' }
};

/* nombres de documento abreviados que usa la interfaz */
window.DOC = {
  cap1: { id: 'Capitulo_1_Descripcio_769_n_de__00_CAP_1_Descripcio_n_de_Proyecto', t: 'Cap. 1 Descripción del proyecto', p: 78 },
  cap2: { id: 'Capitulo_2_Det_y_Just_area_de___CAP_2_Det_y_Just_Area_de_Influencia', t: 'Cap. 2 Área de influencia', p: 45 },
  cap5: { id: 'Capitulo_5_Art_11__00_Cap_5_Descripcio_n_de_los_Efectos_Caracteri_sticas_o_Circunstancias_Art_11', t: 'Cap. 5 Art. 11', p: 52 },
  cap9: { id: 'Capitulo_9_Plan_de_Seguimiento__Capitulo_9._Plan_Seguimiento_Variables_Ambientales', t: 'Cap. 9 Plan de seguimiento', p: 11 },
  an33: { id: 'Anexo_3_3_Suelo__Anexo_3_3_Suelo', t: 'Anexo 3.3 Suelo', p: 46 },
  an38: { id: 'Anexo_3_8_Flora_y_vegetacio_76__Anexo_3_8_Flora_y_Vegetacio_n_', t: 'Anexo 3.8 Flora y vegetación', p: 58 },
  an39i: { id: 'Anexo_3_9_Fauna_terrestre__Anexo_3_9_Fauna_Terrestre_Campan_a_Invierno', t: 'Anexo 3.9 Fauna, campaña invierno', p: 50 },
  an107: { id: 'Anexo_10_7_PAS_160__Anexo_10_7_PAS_160', t: 'Anexo 10.7 PAS 160', p: 17 },
  f106: { id: 'faltante-anexo-10.6', t: 'Anexo 10.6 (PAS 157)', p: 0 }
};

/* orden de llegada: el primero es el más reciente */
window.HALLAZGOS = [
  { n: 10, org: 'SERNAGEOMIN', grav: 'alta', cap: 'Área de influencia', capN: 2, comp: 'Geología y geomorfología', tipo: 'insuficiencia',
    obs: 'Se solicita ampliar el área de influencia, y en consecuencia la caracterización de la componente geológica, a toda la cuenca, toda vez que para el análisis de los peligros geológicos se requieren los estudios de la geología local de la cuenca.',
    citas: [{ doc: 'cap2', pag: 21, folio: '2-18', ok: true, txt: 'considera los siguientes factores: la actividad sísmica histórica y reciente, áreas de susceptibilidad de remoción en masa y áreas de inundación.' }] },
  { n: 9, org: 'SEREMI MMA', grav: 'alta', cap: 'Plan de seguimiento', capN: 10, comp: 'Flora y vegetación', tipo: 'medida',
    obs: 'Se requiere la presentación de un programa de seguimiento para las componentes vegetación, flora y fauna, con indicadores claros de éxito y seguimiento, que sean fiscalizables por la autoridad competente.',
    citas: [{ doc: 'cap9', pag: 5, ok: true, txt: 'Sobrevivencia de individuos transplantados.' }] },
  { n: 8, org: 'DGA', grav: 'alta', cap: 'Permisos ambientales sectoriales', capN: 5, comp: 'Aguas superficiales', tipo: 'pas', pas: '157', conf: 'media',
    obs: 'Se solicita modificar el inicio del canal Interceptor 2, de manera tal que no capte o interfiera con el escurrimiento de la Quebrada 1.',
    citas: [{ doc: 'cap1', pag: 23, ok: true, txt: 'es de la sección de los canales según proyecto del PAS 157 (Anexo 10-6).' },
            { doc: 'f106', pag: null, ok: false, txt: 'El Anexo 10.6 no está en el material entregado; la cita no se pudo verificar.' }] },
  { n: 7, org: 'CMN', grav: 'alta', cap: 'Línea de base', capN: 3, comp: 'Paleontología', tipo: 'omision',
    obs: 'Se solicita que un paleontólogo que cumpla el perfil profesional aprobado por el CMN efectúe una inspección visual en terreno que permita revisar y definir las unidades geológicas presentes en toda el área del proyecto.',
    citas: [{ doc: 'cap2', pag: 34, ok: true, txt: 'La zona central de Chile, en términos de su geografía y condiciones climáticas actuales se distancia considerablemente del escenario paleoclimático' }] },
  { n: 6, org: 'CONAF', grav: 'alta', cap: 'Permisos ambientales sectoriales', capN: 5, comp: 'Flora y vegetación', tipo: 'pas', pas: '150',
    obs: 'Se solicita que el informe de experto utilice la actual Guía para la solicitud de excepcionalidad del artículo 19 de la Ley 20.283 (CONAF, 2020) y desarrolle la evaluación de amenazas sobre la continuidad de Porlieria chilensis en la cuenca.',
    citas: [{ doc: 'an38', pag: 48, ok: true, txt: 'se llevó a cabo un censo en mayo y agosto de 2017 y luego en febrero de 2020.' }] },
  { n: 5, org: 'SAG', grav: 'alta', cap: 'Línea de base', capN: 3, comp: 'Suelo', tipo: 'omision',
    obs: 'Se solicita al titular presentar un mapa digital, en formato SIG, que identifique las unidades homogéneas de suelo en el área de influencia, con su clase de capacidad de uso, la representatividad del muestreo y su metadata.',
    citas: [{ doc: 'an33', pag: 3, ok: true, txt: 'se realiza un mapeo de las unidades homogéneas de suelo definidas, a modo de conocer la distribución espacial de éstas.' }] },
  { n: 4, org: 'DGA', grav: 'alta', cap: 'Área de influencia', capN: 2, comp: 'Hidrogeología', tipo: 'omision',
    obs: 'Se solicita al titular presentar la delimitación y justificación del área de influencia del proyecto para el objeto de protección calidad y cantidad de aguas subterráneas.',
    citas: [{ doc: 'cap5', pag: 35, ok: true, txt: 'El Proyecto no considera la extracción de aguas subterráneas en ninguna de sus fases.' }] },
  { n: 3, org: 'SAG', grav: 'alta', cap: 'Línea de base', capN: 3, comp: 'Fauna', tipo: 'metodologia',
    obs: 'Se solicita justificar la representatividad de las campañas de fauna, ya que se realizan en temporadas que no corresponden a épocas de mayor representatividad de la fauna del sector.',
    citas: [{ doc: 'an39i', pag: 3, ok: true, txt: 'correspondiente a la campaña de invierno realizada los días 01, 02, 03 y 04 de julio del año 2019.' }] },
  { n: 2, org: 'SEREMI Salud', grav: 'media', cap: 'Permisos ambientales sectoriales', capN: 5, comp: 'Residuos y sustancias', tipo: 'inconsistencia', pas: '140',
    obs: 'Se solicita aclarar si el patio de RISES se encontrará techado con planchas de zincalum o similar, ya que en los planos esquemáticos de planta y elevación no se proyecta esa condición.',
    citas: [{ doc: 'an107', pag: 6, ok: true, txt: 'se almacenarán temporalmente en un sector denominado patio de RISES.' }] },
  { n: 1, org: 'SEREMI Agricultura', grav: 'media', cap: 'Descripción del proyecto', capN: 1, comp: 'General', tipo: 'insuficiencia',
    obs: 'Se solicita al titular que complemente la Tabla 1-17, Medidas de Cierre Mina Cardenilla, puesto que no es claro cuáles son las acciones que mantendrá de lo evaluado y aprobado por la Resolución Exenta N° 242/2008.',
    citas: [{ doc: 'cap1', pag: 7, ok: true, txt: 'corresponde a una modificación del Proyecto Mina Cardenilla (RCA Nº242/2008).' }] }
];

/* estado de los agentes en el momento Revisión en vivo (motor inkling: 6 a la vez) */
window.AGENTES = [
  { org: 'SERNAGEOMIN', estado: 'leyendo', doc: 'cap2', pag: 21, n: 1 },
  { org: 'CMN', estado: 'leyendo', doc: 'cap2', pag: 34, n: 1 },
  { org: 'DGA', estado: 'leyendo', doc: 'cap1', pag: 23, n: 2 },
  { org: 'SAG', estado: 'leyendo', doc: 'an33', pag: 3, n: 2 },
  { org: 'CONAF', estado: 'leyendo', doc: 'an38', pag: 48, n: 1 },
  { org: 'SEREMI MMA', estado: 'leyendo', doc: 'cap9', pag: 5, n: 1 },
  { org: 'SEREMI Salud', estado: 'listo', n: 1 },
  { org: 'SEREMI Agricultura', estado: 'listo', n: 1 },
  { org: 'GORE', estado: 'cola' }, { org: 'Municipalidad', estado: 'cola' },
  { org: 'SEREMI MINVU', estado: 'cola' }, { org: 'SEREMI MOP', estado: 'cola' }
];

window.CAPITULOS_ICSARA = [
  'Descripción del proyecto', 'Área de influencia', 'Línea de base', 'Normativa ambiental aplicable',
  'Permisos ambientales sectoriales', 'Efectos, características o circunstancias del art. 11',
  'Predicción y evaluación de impactos', 'Plan de medidas', 'Prevención de contingencias y emergencias',
  'Plan de seguimiento', 'Compromisos ambientales voluntarios'
];
