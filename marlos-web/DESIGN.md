# Marlos: diseño de la vista

Contrato de diseño para implementar `marlos-web/` (Vite, React y TypeScript, sin librería de componentes). Lo leen el
implementador y quien audite. Cada decisión se puede comprobar en las capturas de `bocetos/capturas/`. Fecha: 06-12-2026.

## 1. Modo, tamaño y lo vigente

- Modo: pantalla de producto (Operate) para un producto que todavía no tiene design system. Este documento lo crea.
- Tamaño: L. Siete momentos, cada uno en 1440 y 390, más modo oscuro de la vista principal.
- Lo vigente que no se puede cambiar: los contratos del backend en `docs/marlos/diseno.md` (tipos de evento, forma del
  hallazgo, API en 127.0.0.1:8770), la regla de que una cita no verificada no dibuja arista, y la regla de que en modo
  a ciegas los oficios y el ICSARA real solo aparecen en la Comparación.
- Restricciones técnicas: grafo en canvas con `force-graph` 1.43, nodos = archivos (nunca páginas), anexos colapsados en
  su capítulo sobre 300 archivos, burbujas de agentes y partículas en el mismo canvas.

## 2. Dirección

**Concepto: la mesa del revisor.** Marlos es la mesa donde un evaluador del SEA extiende el expediente, cada organismo
llega con su lápiz de color y marca lo que falta. Tres objetos del mundo físico del evaluador ordenan todo:

1. **La carátula del expediente** (cajetín de plano): la ficha del proyecto con celdas, filetes y cifras en peso 500.
2. **La mesa** (gris mineral con puntos de plotter): el lienzo donde los documentos se extienden y se conectan.
3. **El oficio** (voz de documento público, sin serifa): cada problema se lee como el párrafo que llegaría en el ICSARA,
   "Se solicita al titular...", con su cita y su folio.

Un solo color con significado fijo: **bermellón** marca un problema encontrado y nada más (destello, contador, barra de
gravedad alta, la ficha recién llegada). El **ocre** marca lo que falta (documento citado que no está, cita sin verificar).
Los organismos usan colores de lápiz agrupados por materia (aguas en azules, biodiversidad y suelo en verdes, geología en
cobre, salud en magenta, patrimonio en ocre oscuro, territorio en pizarras y violetas), y su sigla va siempre escrita.

**Default descartado.** Lo que saldría por reflejo: fondo azul noche, grafo de nodos luminosos con halos de neón, una
grotesca con mono para todo y tarjetas blancas redondeadas con píldoras de color por estado. Se descarta porque es la cara
de cualquier herramienta de grafos y de IA, y porque la otra convergencia conocida (papel crema, verde tinta y mono)
tampoco sirve: esta pieza usa gris mineral frío y grafito, una sola familia sin serifa y ninguna mono.

**Direcciones consideradas.**

| Dirección | Metáfora | Por qué no o por qué sí |
|---|---|---|
| A. Carta hidrográfica | Documentos como estaciones de una cuenca; aristas como cauces | Se lee como mapa de un río, no como expediente: significa otra cosa |
| B. Sala de lectura | Grafito cálido y una lámpara que ilumina el documento que se lee | Bonita en oscuro, pero empuja a halos y la dirección pide calma diurna |
| C. La mesa del revisor (elegida) | Carátula, mesa de plotter, oficio y lápices por organismo | Sale del mundo físico del SEA; el producto se muestra como documento real |

**Referencias** (principio que se toma, no la paleta):
- Técnica: la figura de Project Check (ejemplar JAPS): rótulos pegados al dibujo y numeración sobre el trazo; aquí, el riel
  de pasos con número sobre la línea y las etiquetas de nodo en el mismo color que su forma.
- Tono: el informe de Project Check: el producto como documento real con su dato ("pág. 21", "folio 2-18", "N.º 10").
- Anti referencia: los paneles de administración con barra lateral saturada y píldoras de colores (rechazo de Jean a
  Rendición CORFO). Aquí no hay píldoras de estado ni barras laterales de color.

## 3. Sistema

### 3.1 Tokens (fuente: `bocetos/marlos.css`)

```yaml
color:
  claro:
    lienzo: "#E6E9E8"        # mesa del grafo
    panel: "#F6F7F6"         # columnas laterales y barra superior
    superficie: "#FFFFFF"    # fichas, lector, hoja del ICSARA
    hundido: "#EEF0EF"       # campos, pistas de progreso
    tinta: "#1A1C1F"
    tinta-2: "#454A52"
    tinta-3: "#5F656E"
    linea: "#C9CFD3"         # filetes decorativos (no bordes de control)
    linea-fuerte: "#7D858E"  # bordes de control, 3:1 o más
    hallazgo: "#B9381A"      # bermellón, solo problemas
    hallazgo-suave: "#F7E4DD"
    sobre-hallazgo: "#FFFFFF"
    faltante: "#8A5A00"      # ocre, solo faltantes y citas sin verificar
    faltante-suave: "#F4EBD6"
    verificada: "#2C6B3F"
    foco: "#1F5FA8"
    anillo-burbuja: "#E6E9E8"
  oscuro:
    lienzo: "#141518"
    panel: "#1B1D21"
    superficie: "#24272C"
    hundido: "#202328"
    tinta: "#ECEDEF"
    tinta-2: "#BFC3C9"
    tinta-3: "#9AA0A8"
    linea: "#34383F"
    linea-fuerte: "#6A717B"
    hallazgo: "#FF7A57"
    hallazgo-suave: "#3A211B"
    sobre-hallazgo: "#141518"
    faltante: "#E0A84A"
    faltante-suave: "#33291A"
    verificada: "#7CC98F"
    foco: "#8DB8F0"
    anillo-burbuja: "#BFC3C9"
  organismos:                 # mismos valores en claro y oscuro; en oscuro la burbuja lleva anillo claro
    DGA: "#1F5FA8"            # aguas
    DOH: "#2A6E8F"
    SAG: "#5E6E12"            # biodiversidad y suelo
    CONAF: "#16695A"
    SEREMI MMA: "#2F7A3E"
    SERNAGEOMIN: "#8A4B1C"    # geología
    SEREMI Salud: "#93306F"   # salud
    CMN: "#7A5C1A"            # patrimonio
    GORE: "#5A4A99"           # territorio
    Municipalidad: "#2E6C74"
    SEREMI MINVU: "#6B5560"
    SEREMI MOP: "#3E5A86"
    SEREMI Agricultura: "#80622A"
    SEREMI Transportes: "#6A4E7E"
    CONADI: "#7D4B4B"
tipo:
  voz: "Source Sans 3 (Google Fonts, 400, 500 e itálica); misma familia que la interfaz"
  ui: "Source Sans 3 (Google Fonts, 400 a 700)"
  escala: { xs: 12, s: 13, m: 15, l: 18, xl: 24, xxl: 34 }
espacio: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48 }
radio: { 1: 3, 2: 6, 3: 10 }
sombra:
  1: "0 1px 0 rgba(26,28,31,.06), 0 1px 3px rgba(26,28,31,.08)"
  2: "0 2px 4px rgba(26,28,31,.06), 0 12px 28px -8px rgba(26,28,31,.22)"   # teñida con la tinta, nunca gris azulado
motion:
  control: 160ms
  panel: 280ms
  entrada: 520ms
  curva-salida: "cubic-bezier(0.16, 1, 0.3, 1)"
```

Los organismos que no están en la tabla (SUBPESCA, Vialidad, SEREMI Energía, DIRECTEMAR, SEREMI Desarrollo Social) toman
un gris pizarra de la misma familia (`#4B5D73`, `#4F5B66`, `#6E5A2E`, `#33566E`, `#62566E`); nunca se inventa un color
saturado nuevo. Un agente por organismo y grupo temático usa el color del organismo; si hay dos grupos del mismo
organismo, la burbuja agrega una letra pequeña del grupo bajo la sigla (por ejemplo DGA con "s" y "h").

### 3.2 Contraste verificado (WCAG 2.2 AA)

Calculado con la fórmula de luminancia relativa sobre los colores compuestos reales (script en el registro de esta
etapa). Texto normal pide 4,5; bordes de control, foco y objetos gráficos piden 3.

| Par (claro) | Lienzo | Panel | Superficie |
|---|---|---|---|
| tinta | 13,97 | 15,90 | 17,08 |
| tinta-2 | 7,30 | 8,31 | 8,92 |
| tinta-3 (texto secundario) | 4,81 | 5,47 | 5,88 |
| linea-fuerte (bordes de control) | 3,06 | 3,48 | 3,74 |
| hallazgo | 4,72 | 5,37 | 5,76 |
| faltante | 4,85 | 5,52 | 5,93 |
| verificada | 5,24 | 5,96 | 6,40 |
| foco | 5,27 | 6,00 | 6,44 |

| Par (oscuro) | Lienzo | Panel | Superficie |
|---|---|---|---|
| tinta | 15,59 | 14,41 | 12,79 |
| tinta-2 | 10,32 | 9,54 | 8,47 |
| tinta-3 | 6,93 | 6,40 | 5,68 |
| linea-fuerte | 3,70 | 3,42 | 3,04 |
| hallazgo | 7,11 | 6,57 | 5,83 |
| faltante | 8,58 | 7,93 | 7,04 |
| verificada | 9,22 | 8,53 | 7,57 |
| foco | 8,91 | 8,24 | 7,31 |

Otros pares: texto sobre bermellón 5,76 (claro) y 7,11 (oscuro, texto oscuro); tinta-2 sobre hallazgo-suave 7,26 y 8,40;
faltante sobre faltante-suave 5,00 y 6,70; botón primario (panel sobre tinta) 15,90 y 14,41. Sigla blanca sobre cada
color de organismo: entre 5,28 (SEREMI MMA) y 7,31 (GORE). Relleno de burbuja contra el lienzo claro: entre 4,32 y 5,98.
En oscuro los rellenos quedan entre 2,50 y 3,46 contra el lienzo, por eso la burbuja lleva el anillo de 2 px
`anillo-burbuja` (10,3 contra el lienzo oscuro), que es el borde que cumple 1.4.11. `linea` (#C9CFD3) es solo filete
decorativo: nunca se usa como único borde de un control.

### 3.3 Tipografía

- **Una sola familia sin serifa: Source Sans 3** (pedido del usuario el 06-12-2026: nada de serifas). La jerarquía sale
  de tamaño y peso, no de mezclar familias.
- **Voz del documento** (variable `--f-voz`, misma familia): título de la carátula y cifras en 500; texto de cada
  observación a 16,5 px con interlínea 1,38; citas en cursiva a 14,5 px; la hoja del ICSARA y los titulares de cada vista.
- **Interfaz** (`--f-ui`): rótulos en versalitas de 12 px con 0,06 em, metadatos de 12 a 13 px, cuerpo de 15 px. Cifras
  de tabla con `font-variant-numeric: tabular-nums`.
- No hay fuente mono. Las páginas, folios y números de observación se escriben como en un oficio: "pág. 21", "folio
  2-18", "N.º 10".

### 3.4 Reglas nombradas

1. **Un acento, un significado.** Bermellón solo para problemas encontrados. Ocre solo para faltantes y citas sin
   verificar. Verde `verificada` solo para el sello de cita verificada.
2. **El color nunca va solo.** Gravedad: tres barras crecientes más la palabra (Alta, Media, Baja). Organismo: punto de
   color más la sigla escrita. Faltante: forma punteada más "?" más "falta" en la etiqueta. Cita: sello con ícono y texto.
3. **Sin píldoras.** Filtros y etiquetas son rectángulos de radio 3 con borde `linea-fuerte`; estados se escriben.
4. **Filetes, no tarjetas.** Las listas se separan con filetes de 1 px; la única caja con sombra es la que flota sobre
   la mesa (lector, hoja de organismos, hoja del ICSARA).
5. **Cifra con su denominador.** "61 de 93", "11 de 12", "180 de 226", "pág. 21 de 45".
6. **Lo que no se sabe se escribe.** "por confirmar" en itálica `tinta-3`, nunca un guion ni un cero inventado.

## 4. Gramática visual del grafo

Fuente de verdad del dibujo: `bocetos/grafo.js` (SVG estático que fija formas y tamaños; la app lo dibuja en canvas).

### 4.1 Nodos (documentos)

| Tipo | Forma | Relleno y borde | Tamaño | Etiqueta |
|---|---|---|---|---|
| Capítulo | Círculo | Relleno `tinta`, número del capítulo en `lienzo` dentro | radio 9 + 1,5 por raíz de páginas (Cap. 4, 97 págs.: 23,8) | Siempre: "Cap. 4 Predicción de impactos" |
| Anexo | Cuadrado con radio 2,5 y dos líneas de texto dibujadas | `superficie` con borde `tinta` 1,6 | lado 2 por (6 + raíz de páginas) | Con zoom 1,4 o más, o si un agente lo lee: "An. 3.8 Flora y vegetación" |
| Portada de anexo | Cuadrado sin líneas | Igual que anexo | radio 7 | Nunca |
| Apéndice | Cuadrado pequeño | Relleno `tinta-3` | radio 5 + 0,7 por raíz de páginas | Con zoom 2 o más |
| Documento suelto | Círculo pequeño | `superficie` con borde `tinta` 1,4 | radio 4,5 | Solo al pasar el puntero o con foco |
| Faltante | Círculo punteado (3 y 2,4) con "?" | `faltante-suave` con borde `faltante` 1,5 | radio 8 | "An. 10.6 falta", en `faltante` |

Etiquetas: Source Sans 3, 12,5 px seminegrita en capítulos y 11 px en el resto, con un trazo de 4 px del color del lienzo
detrás (halo de legibilidad, no brillo). Si el nodo está en el 15 % derecho del encuadre, la etiqueta va a su izquierda.

Disposición: fuerza de `force-graph` más una atracción suave de cada nodo al ancla de su capítulo, y de cada faltante a
un arco alrededor de su capítulo (los 3.x rodean el Cap. 3, los 10.x el Cap. 10). Las aristas `remite_a` hacia faltantes
no mueven al faltante; así el ocre queda agrupado y no ensucia el centro. Con más de 300 archivos, los anexos se
colapsan en su capítulo: el capítulo dibuja un segundo anillo fino y un número "+42 anexos" al costado; doble clic los
despliega.

### 4.2 Aristas (relaciones con motivo)

| Verbo | Trazo | Color | Remate |
|---|---|---|---|
| `parte_de` | Recto, 1,1 px | `tinta-3` | Ninguno (corto, jerarquía) |
| `remite_a` | Recto, 1 px, opacidad 0,55 | `linea-fuerte` | Punto de 1,9 px en el destino |
| `remite_a` a faltante | Punteado 4 y 3, opacidad 0,5 | `faltante` | Punto ocre |
| `trata_tema` | Curva cuadrática punteada 1 y 4, puntas redondas | `linea-fuerte` | Ninguno |
| `pas` | Doble línea: 3 px `tinta` con 1 px `lienzo` encima | `tinta` | Ninguno; al pasar el puntero muestra "PAS 157" |

El motivo de cada relación aparece al pasar el puntero o con foco sobre la arista, en una ficha con la cita literal que
la originó ("cita: ... (pág. 52)"). Durante la Revisión las aristas bajan a la mitad de su opacidad para que manden las
burbujas.

### 4.3 Burbujas de agentes

- Círculo de radio 19 con el color del organismo, anillo de 2 px `anillo-burbuja` y sigla corta en blanco (11,5 px; 9,5 px
  si pasa de 4 letras): SAG, DGA, CONAF, CMN, GORE, Muni, MMA, Salud, Agri, MOP, MINVU, SNGM (SERNAGEOMIN).
- Mientras lee: un segundo anillo punteado (5 y 4) a 5 px, del color del organismo con opacidad 0,7, que gira lento.
- Posición: a 50 px del borde del documento que lee, en la dirección con más aire alrededor (se prueban 24 ángulos y se
  elige el de mayor distancia a otros nodos, penalizando alejarse de la dirección centro a documento). Dos agentes en el
  mismo documento se abren en abanico de 0,95 rad.
- Línea de lectura: 2 px del color del organismo, desde el borde de la burbuja al borde del documento. Partículas
  (`linkDirectionalParticles` 3, ancho 2,6, velocidad 0,006) viajan **del documento a la burbuja**: el texto fluye hacia
  quien lo lee.
- Rótulo "pág. 21" junto a la burbuja, del lado de afuera.
- Una cita no verificada no dibuja línea ni partículas (regla del backend).

## 5. Composición por momento

Tres columnas en 1440: izquierda 296 px (proyecto y controles), centro flexible (la mesa), derecha 404 px (problemas).
Barra superior de 56 px con la marca, el nombre del proyecto con su expediente y el riel de pasos numerados sobre el
trazo (Material, Entrelazado, Organismos, Revisión, ICSARA): paso hecho con círculo lleno, actual con aro grueso y
`aria-current="step"`. A la derecha, el estado escrito y la acción destructiva (Cancelar revisión, borde bermellón).

En 390: barra de 52 px (marca y nombre), una sola vista y, desde la Revisión, barra inferior de 60 px con tres pestañas
(Grafo, Problemas, ICSARA) y el contador de problemas en bermellón. La Comparación vive dentro de la pestaña ICSARA.

| Momento | Izquierda | Centro | Derecha | 390 |
|---|---|---|---|---|
| 1a. Nuevo proyecto, vacío | "Proyectos", vacío con qué significa | Zona de soltar con marcas de corte de plano en las esquinas, titular de 44 px "Suelta aquí el EIA completo.", pila de hojas con una ocre punteada (lo que faltará), botón Elegir archivos | "O desde el SEIA": id del expediente, Correr a ciegas, Crear proyecto | Una columna: material arriba, SEIA abajo |
| 1b. Archivos subiendo | Igual | Lista de archivos con estado escrito y pista de progreso: Listo, Convirtiendo a texto, Sin capa de texto (en cola para OCR, ocre), Subiendo, La subida se cortó (Reintentar), En cola | Nombre del proyecto, Listos 2 de 7, Con error 1, Entrelazar deshabilitado con su razón escrita | Lista en una columna |
| 2. Entrelazándose | Carátula, fases con su cifra (Relaciones 61 de 93 con pista), últimas relaciones con su motivo | Grafo creciendo; las 3 relaciones más nuevas se dibujan en `tinta-2`; leyenda abierta (primera vez) | "Faltan 15": cada anexo faltante con cuántas veces se cita, la cita literal y dónde | Franja de progreso arriba, grafo, hoja inferior "Faltan 15 anexos" |
| 3. Organismos y motor | Carátula con PAS citados y "Cómo se sugiere" (pesos reales: sector 45 %, región 15 %, temas 30 %, PAS 10 %; los 12 de mayor puntaje sobre 0,30) | Hoja sobre la mesa atenuada: "Quién revisa este EIA", sugeridos 12 y no sugeridos 8, cada uno con casilla, ficha, motivos y puntaje con barra y la marca bermellón del mínimo 0,30 | Motor (inkling, Claude, Codex) como radios con lo que hace cada uno; estimación (agentes, tokens, minutos); Revisar con 12 organismos | Lista y pie fijo con el botón |
| 4. Revisión en vivo | Carátula, lista de agentes con estado (leyendo documento y página, terminó, en cola) y su cuenta; motor y tokens | Grafo con burbujas, líneas de lectura y destello; estado "6 leyendo, 2 terminaron, 4 en cola"; leyenda plegada | Problemas 10, resumen por gravedad, filtros, lista de fichas de oficio, la más nueva arriba con fondo bermellón suave | Grafo encuadrado en las burbujas, hoja inferior con el último problema, barra inferior |
| 5. Detalle de un problema | Ficha del problema (gravedad, tipo, organismo, agente, capítulo ICSARA, componente, confianza, citas) y las relaciones del documento | Grafo atenuado con el documento resaltado y sus vecinos; lector flotante de 452 px con la página citada y la cita marcada | La ficha activa con borde `tinta` de 2 px | Lector a pantalla completa con "Volver a problemas" |
| 6. ICSARA | Índice por capítulo con su cuenta y cuenta por organismo | Hoja blanca del borrador, membrete, capítulos numerados en el orden del brief, observaciones 1.1, 2.1, con organismo, componente y página; capítulos vacíos escritos; descargas .md y .json | Problemas (sin citas, para no repetir) | La hoja en una columna |
| 7. Comparación (a ciegas) | Corrida terminada y "Cómo se mide" | Titular con la conclusión, tres cifras, tabla por organismo con reales, barra, Marlos, cobertura y precisión útil | Detalle del organismo seleccionado, observación real por observación real, con Completa, Parcial o No | Cifras apiladas y tabla sin columnas de barra |

Orden de capítulos del ICSARA (fijo): Descripción del proyecto, Área de influencia, Línea de base, Normativa ambiental
aplicable, Permisos ambientales sectoriales, Efectos, características o circunstancias del art. 11, Predicción y
evaluación de impactos, Plan de medidas, Prevención de contingencias y emergencias, Plan de seguimiento, Compromisos
ambientales voluntarios.

### 5.1 La ficha de problema (pieza central)

De arriba a abajo: gravedad (barras más palabra), punto y sigla del organismo, capítulo del ICSARA o "PAS 157", número
"N.º 10" a la derecha; la observación en Source Sans 3 a 16,5 px; cada cita con filete izquierdo (sólido si está verificada,
punteado ocre si no), el texto literal entre comillas tipográficas en itálica, y debajo el enlace "Cap. 2 Área de
influencia, pág. 21" más el sello "Cita verificada" o "Sin verificar: documento faltante". Si la confianza baja, una
línea lo dice ("Confianza media: una de sus dos citas no se pudo verificar"). Toda la ficha es un botón accesible.

## 6. Coreografía del motion

Toda animación del canvas sale de eventos del backend, nunca de temporizadores propios. Curva de salida
`cubic-bezier(0.16, 1, 0.3, 1)`; nada de rebote. Solo `transform` y `opacity` en el DOM.

| Momento | Disparador | Qué pasa | Duración |
|---|---|---|---|
| Documento aparece | `documento_agregado` | El nodo entra en el ancla de su capítulo con escala 0,6 a 1 y opacidad 0 a 1; dos aros de `tinta` (0,55 y 0,22) se abren y se apagan. Los faltantes entran ya punteados | 520 ms; aros 900 ms |
| Relación aparece | `enlace_agregado` | La arista se dibuja del origen al destino (longitud de trazo) en `tinta-2` y luego baja a su estilo; la simulación se recalienta con `d3ReheatSimulation` suave (alpha 0,3) | 600 ms |
| Ráfaga | Más de 10 eventos en 200 ms | Se agrupan: aparecen juntos en un solo cuadro, sin cola de animaciones | |
| Agente aparece | `agente_aparece` | La burbuja nace en el borde de la mesa más cercano a sus documentos, escala 0,4 a 1 | 400 ms |
| Agente lee | `agente_lee` | La burbuja viaja a su nueva posición junto al documento (interpolación de posición, no salto); la línea de lectura se estira con ella; partículas encendidas; rótulo "pág. N" cambia con fundido | viaje 700 ms |
| Agente busca | `agente_busca` | El anillo punteado gira más rápido y el rótulo dice "busca" durante 1,2 s; sin línea | |
| Encuentra un problema | `hallazgo` | El documento citado destella: anillo bermellón de 3 px más dos aros que se abren (radio más 13 y más 22) y se apagan; etiqueta "N.º 10 encontrado" junto al nodo 2 s | destello 900 ms |
| Entra a la barra | `hallazgo` (160 ms después del destello) | La ficha entra arriba de la lista desde 12 px arriba con opacidad 0 a 1; las demás bajan con FLIP; fondo bermellón suave que se desvanece en 6 s | 280 ms |
| Contador | `hallazgo` | El número cambia sin animar el ancho; el globo de la pestaña móvil late una vez (escala 1 a 1,15 a 1) | 300 ms |
| Agente termina | `agente_termina` | La burbuja se aleja 30 px hacia afuera y se desvanece; su fila dice "Terminó" y su cuenta | 500 ms |
| ICSARA | `icsara_actualizado` | La observación nueva entra en su capítulo con el mismo fondo bermellón suave y la marca "Recién incorporada" | 280 ms |
| Clic en un problema | Usuario | La cámara centra el documento (`centerAt` y `zoom` en 600 ms), el resto baja a 0,28, el lector entra desde la derecha 16 px con opacidad | 280 ms |

**Reduced motion** (`prefers-reduced-motion: reduce`): sin partículas, sin giros ni aros que se abren; la burbuja salta
a su posición; el destello es un anillo bermellón fijo durante 2 s; las fichas aparecen sin desplazamiento; la cámara no
vuela, cambia de encuadre de una vez. El estado final es idéntico.

**Pausa**: botón "Pausar animación" en los controles del grafo (las partículas pueden durar minutos); se pausa sola con
la pestaña oculta (`visibilitychange`) y cuando el grafo no está a la vista en 390.

**Anuncios**: la lista de problemas es `aria-live="polite"` con `aria-relevant="additions"`, pero se anuncia como máximo
un resumen cada 10 s ("2 problemas nuevos, 1 alta"); los eventos de lectura no se anuncian.

## 7. Estados e interacciones

| Estado | Aspecto | Foco después |
|---|---|---|
| Sin proyectos | "Aún no hay proyectos." y qué significa | Botón Elegir archivos |
| Arrastrando sobre la mesa | Las marcas de esquina pasan a `tinta` 3 px y el titular cambia a "Suéltalos" | |
| Subiendo | Fila por archivo con estado escrito y pista | Se mantiene donde estaba |
| Sin capa de texto | Ocre: "Sin capa de texto: en cola para OCR" | |
| Error de subida | Texto bermellón junto al archivo, "Reintentar" | Botón Reintentar de esa fila |
| Id del SEIA inválido | Error bajo el campo con `aria-invalid` y `aria-describedby`: "El id tiene 10 dígitos; revisa el número que sigue a id_expediente" | Campo |
| Id sin descargar y a ciegas marcado | Aviso bajo la casilla: "Este expediente no está descargado; a ciegas necesita los oficios en el disco" | Casilla |
| Entrelazando | Fases con cifra; la mesa crece; Cancelar | |
| Organismos sin ninguno marcado | Revisar deshabilitado con razón escrita: "Marca al menos un organismo" | |
| Estimando | Valores en `tinta-3` "calculando" mientras responde `/estimar` | |
| Revisión, primer minuto sin problemas | Barra derecha: "Los agentes están leyendo. Los problemas aparecen aquí apenas alguno encuentra uno." con la lista de lo que lee cada uno | |
| Filtro sin resultados | "Ningún problema de alta gravedad todavía" y "Quitar filtro" | Quitar filtro |
| Error de un agente | Fila del agente en bermellón: "Se detuvo: (mensaje)"; Reintentar este agente; los demás siguen | |
| Fuga sospechosa (`fuga_sospechosa`) | Aviso ocre arriba de la barra: "Un agente intentó leer fuera de su carpeta (ruta). Sus problemas quedan marcados." | |
| Conexión perdida | Franja `hundido` bajo la barra superior: "Sin conexión con el servidor; reintentando" y, al volver, retoma con `Last-Event-ID` sin duplicar | |
| Cancelar revisión | Diálogo `<dialog>`: "¿Cancelar la revisión? Lo encontrado hasta ahora se conserva." Cancelar revisión, Seguir revisando | Al cerrar, vuelve al botón |
| Cancelada | `corrida_estado` cancelada: burbujas se apagan, estado "Revisión cancelada, 10 problemas conservados", ICSARA parcial descargable | Botón Revisar de nuevo |
| Terminada | Estado "Revisión terminada"; pestaña Comparación se habilita si es a ciegas | |
| Cita sin verificar | Filete punteado ocre, sello "Sin verificar", sin arista en el grafo | |
| Capítulo del ICSARA vacío | "Sin observaciones todavía." en itálica | |
| Sin JavaScript | Página estática con el mensaje de que Marlos necesita JavaScript | |
| Sin canvas | El grafo cae a una lista de documentos por capítulo con sus relaciones; la barra de problemas sigue igual | |

### 7.1 Foco y teclado

- Foco visible en todo: contorno de 2 px `foco` con separación 2 px (5,27 o más contra cualquier fondo).
- Orden de Tab: barra superior, columna izquierda, pestañas del centro, grafo, columna derecha.
- El canvas es un elemento enfocable con `role="application"` y nombre "Grafo del EIA". Con foco: flechas recorren
  documentos por cercanía, Enter abre el documento en el lector, Esc vuelve al encuadre general, + y - hacen zoom, 0
  encuadra todo. El documento activo dibuja el aro de foco `foco` alrededor del nodo y se anuncia en una región
  `aria-live` ("Cap. 2 Área de influencia, 45 páginas, 7 relaciones, 2 problemas").
- Lista de problemas: j y k (o flechas con foco en la lista) bajan y suben; Enter abre el detalle; Esc cierra el lector
  y devuelve el foco a la ficha que lo abrió.
- En el lector: flechas izquierda y derecha cambian de página; la cita marcada recibe foco al abrir.
- Objetivos táctiles de 44 px en 390 (pestañas inferiores de 60 px); en escritorio nunca menos de 32 px.
- Pestañas con `role="tablist"`; la Comparación deshabilitada explica por qué al enfocarla ("Se habilita al terminar una
  revisión a ciegas"), sin depender de `title`.

## 8. Versión 390

- Pestañas inferiores Grafo, Problemas, ICSARA desde la Revisión; antes, una sola vista por paso.
- Grafo: encuadre que sigue a las burbujas activas (en la lámina, el tercio superior del EIA donde están los capítulos
  1, 2 y 4); etiquetas solo de capítulos y de documentos leídos; sin leyenda (botón Leyenda en el menú de tres puntos).
- Hoja inferior con el último problema (tres líneas); al tocarla sube a la pestaña Problemas en esa ficha.
- Chip de estado arriba del grafo: "6 leyendo, 2 terminaron, 4 en cola".
- Lector a pantalla completa con "Volver a problemas".
- Comparación: cifras apiladas; la tabla esconde "En la corrida" y la barra, y escribe "No sugerido" bajo el nombre.
- Altura con `100dvh`; sin scroll lateral (medido: ancho de documento 390 en las nueve láminas).

## 9. Contenido y fuentes

| Dato | Fuente |
|---|---|
| Proyecto, carátula, 30 documentos, 669 páginas, 15 faltantes, 93 relaciones, PAS citados | `salida/marlos/seia-2149563100/proyecto.json` |
| Documentos, tipos, capítulos y páginas del grafo | `indice.json` |
| Relaciones y sus motivos, citas de los faltantes | `enlaces.jsonl` |
| 20 organismos con puntaje, motivos y sugerido; pesos y mínimo 0,30 | `organismos.json` y `marlos/seleccion.py` |
| Texto de la página 21 del Cap. 2 en el lector | `salida/marlos/seia-2149563100/eia/` |
| Problemas N.º 1 a 10 | Ejemplo ilustrativo tomado de oficios reales (`data/obs/2149563100/r1_*.jsonl`): organismo, gravedad, capítulo y componente reales; la redacción sigue la cita del oficio; cada cita del EIA se buscó literal en el texto del EIA con su página |
| 226 observaciones reales de 14 organismos, por organismo | `data/obs/2149563100/r1_OBSERVACIONES_*.jsonl` |
| SAG: 15 observaciones reales, inkling 0 completas, 8 parciales, 7 no, cobertura 0,267, precisión útil 0,714, 14 observaciones | `prueba/loo_2149563100/evaluacion.md` (contraste previo, no una corrida de Marlos) |
| Tokens, minutos, problemas totales de la corrida, cobertura y precisión de los demás organismos | Por confirmar |
| Estados de subida (porcentajes, el corte de Anexo 3.3) | Ilustrativos; nombres y páginas de archivo reales |

## 10. Bocetos

HTML estáticos en `bocetos/` (abren con cualquier servidor estático; `?oscuro` cambia de tema, `?subiendo` muestra la
subida). Capturas en `bocetos/capturas/`:

| Momento | 1440 | 390 |
|---|---|---|
| 1a. Nuevo proyecto, vacío | `01-nuevo-proyecto-1440.png` | `01-nuevo-proyecto-390.png` |
| 1b. Archivos subiendo | `01b-subiendo-1440.png` | `01b-subiendo-390.png` |
| 2. Entrelazándose | `02-entrelazado-1440.png` | `02-entrelazado-390.png` |
| 3. Organismos y motor | `03-organismos-1440.png` | `03-organismos-390.png` |
| 4. Revisión en vivo | `04-revision-1440.png` | `04-revision-390.png` |
| 4. Revisión en vivo, oscuro | `04-revision-oscuro-1440.png` | `04-revision-oscuro-390.png` |
| 5. Detalle con texto citado | `05-detalle-1440.png` | `05-detalle-390.png` |
| 6. ICSARA | `06-icsara-1440.png` | `06-icsara-390.png` |
| 7. Comparación | `07-comparacion-1440.png` | `07-comparacion-390.png` |

Los bocetos son prototipo desechable: el SVG del grafo y las posiciones precalculadas (`datos-grafo.js`) solo fijan la
gramática; la app usa `force-graph`.

## 11. Para el implementador: piezas que hay que construir

No hay kit; estas piezas se crean desde los tokens:

| Pieza | Nota |
|---|---|
| `Carátula` | Cajetín de dos columnas con filetes; celdas `ancho`; cifras en Source Sans 3, peso 500 |
| `RielDePasos` | Números sobre el trazo, `aria-current="step"` |
| `FichaProblema` | Sección 5.1; variante activa, nueva y sin citas |
| `Gravedad` | Tres barras más palabra; alta en bermellón |
| `Cita` | Verificada o sin verificar; enlace al lector |
| `ListaAgentes` | Ficha circular del organismo, documento y página, cuenta |
| `Lector` | Página por página desde `GET /docs/{doc}/paginas/{n}`, marca de la cita con `<mark>` |
| `HojaIcsara` | Capítulos fijos, numeración por capítulo, descargas |
| `TablaComparacion` | Reales, barra, Marlos, cobertura, precisión; colspan "por confirmar" |
| `Grafo` | `force-graph` con `nodeCanvasObject` para formas, `linkCanvasObject` para estilos, capa propia para burbujas, destellos y etiquetas; `linkDirectionalParticles` solo en aristas agente a documento |
| `MesaDeCarga` | Zona de soltar con marcas de corte; lista de archivos con estados |

Pruebas visuales mínimas al implementar: las nueve láminas en 1440 y 390 lado a lado con estas capturas, Tab completo
con foco visible, modo oscuro, reduced motion y la revisión reproducida con `?ritmo=10` desde un `eventos.jsonl` real.
