# Argos: diseño de la vista

Contrato de diseño para implementar `marlos-web/` (Vite, React y TypeScript, sin librería de componentes). Lo leen el
implementador y quien audite. Cada decisión se puede comprobar en las capturas de `bocetos/capturas/`. Fecha: 06-12-2026.

## 1. Modo, tamaño y lo vigente

- Modo: pantalla de producto (Operate) para un producto que todavía no tiene design system. Este documento lo crea.
- Tamaño: L. Siete momentos, cada uno en 1440 y 390, más modo oscuro de la vista principal.
- Lo vigente que no se puede cambiar: los contratos del backend en `docs/marlos/diseno.md` (tipos de evento, forma del
  hallazgo, API en 127.0.0.1:8770), la regla de que una cita no verificada no dibuja arista, y la regla de que en modo
  a ciegas los oficios y el ICSARA real solo aparecen en la Comparación.
- Restricciones técnicas: grafo en canvas con `force-graph` 1.43, nodos = archivos (nunca páginas), partes de un mismo
  capítulo agrupadas bajo él (4.4), burbujas de agentes y partículas en el mismo canvas.

## 2. Dirección

**Concepto: la mesa del revisor.** Argos es la mesa donde un evaluador del SEA extiende el expediente, cada organismo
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
| Faltante | Círculo punteado (2,4 y 2) con "?" | `faltante-suave` con borde `faltante` 1,5 | radio 6 | "An. 10.6 falta", en `faltante` |

Etiquetas: Source Sans 3, 12,5 px seminegrita en capítulos y 11 px en el resto, con un trazo de 4 px del color del lienzo
detrás (halo de legibilidad, no brillo). Si el nodo está en el 15 % derecho del encuadre, la etiqueta va a su izquierda.

Disposición: fuerza de `force-graph` más una atracción suave de cada nodo al ancla de su capítulo, y de cada faltante a
un arco alrededor de su capítulo (los 3.x rodean el Cap. 3, los 10.x el Cap. 10). Las aristas `remite_a` hacia faltantes
no mueven al faltante; así el ocre queda agrupado y no ensucia el centro. Desde el grafo limpio (4.4) la disposición
usa anclas fijas en anillo sin fuerzas de aristas; 4.4 manda donde difiera de este párrafo.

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

### 4.4 Grafos grandes: agrupación y nivel de detalle

Código: `src/funcionalidades/grafo/agrupacion.ts` (agrupar, fundir y nivel de detalle), `etiquetas.ts` (ubicación de
etiquetas), `disposicion.ts` (racimos y anclas) y `EscenaGrafo.ts` (prioridades). Pruebas: `agrupacion.test.ts` y
`etiquetas.test.ts`, con una muestra recortada de Penco en `__fixtures__/grafo-penco.json`.

**Cuándo cambia el comportamiento.** No hay un umbral por tamaño del EIA: las mismas reglas corren en todos. Lo que
cambia con el tamaño es cuánto se ve. La agrupación se decide capítulo por capítulo: un capítulo que llega en dos o más
archivos (sin contar faltantes) pasa a un nodo de capítulo con sus partes; uno de un solo archivo se dibuja como en 4.1.
En Penco (105 documentos, 697 relaciones) solo el Cap. 3 se agrupa, con 5 archivos: secciones A, B parte 1, B parte 2, C
y D. Un EIA con un archivo por capítulo, como Cardenilla, no tiene ningún nodo agrupado.

**Un nodo por capítulo con sus partes.**

- Centro: nodo virtual `capitulo:N` (no es un documento ni abre el lector). Círculo `tinta` con el número, como un
  capítulo, más un segundo anillo fino `tinta-3` a 3,2 de su borde. Radio de capítulo según su parte más larga (9 + 1,5
  por raíz de páginas) con tope 30; sus páginas son la suma de las partes. Nombre: "Cap. 3 Línea de base" si todas las
  partes comparten rol; si no, "Cap. 3".
- Partes: satélites circulares `tinta-2` de radio 6 + 0,4 por raíz de páginas, con su sigla en `lienzo` dentro ("A",
  "B1"). Sigla y nombre salen del archivo ("Capitulo 03-Seccion B- Ecosistemas Terrestres Parte 1 Rev.0" da "B1" y "3B
  Ecosistemas terrestres, parte 1"); sin sección, la sigla es el número de parte o la posición. Van ordenadas A, B1, B2,
  C, D, en un arco pegado al centro y hacia afuera del anillo, a la suma de ambos radios más 3.
- Cada parte se une a su centro con una arista `parte_de` agregada por la app. Las relaciones del backend siguen en cada
  parte: no se trasladan al centro.
- Clic o Enter sobre el centro acerca la vista a sus partes. Pasar el puntero, enfocarlo o resaltarlo activa también sus
  partes, y su ficha dice "5 partes, 1284 páginas. Clic para acercar sus partes."

**Racimos y faltantes.** Cada documento va al racimo de su capítulo. Si no tiene capítulo, al del número con que empieza
su anexo (el faltante 3C.43 va al Cap. 3); si tampoco, al capítulo que más lo cita (empate: el de menor número); si nadie
lo cita, al grupo sin capítulo que cierra el anillo. Los racimos forman un anillo algo más alto que ancho, ordenado por
capítulo desde arriba y en el sentido del reloj. Dentro de cada racimo, los documentos se ordenan en un girasol y los
faltantes en otro girasol más chico al costado, así el ocre queda junto y no se mezcla. El faltante baja a radio 6,
opacidad 0,85 y punteado 2,4 y 2, siempre con su "?". Con zoom menor a 2,2 los faltantes de un racimo llevan un solo
rótulo "Faltan 27" (o "Falta 1"), abajo o arriba del grupo; con zoom 2,2 o más cada uno lleva el suyo, "An. 10.6 falta".
Con un documento resaltado, el rótulo del grupo solo se muestra si alguno de sus faltantes es vecino.

**Aristas por defecto y a demanda.**

- En reposo solo se ve la estructura: `parte_de`, a opacidad 0,42. En Penco son 77 de las 697 relaciones.
- Las de un documento (`remite_a`, `trata_tema`, `pas`, desde y hacia él) aparecen al pasar el puntero, con foco o al
  resaltarlo; las de un centro incluyen las de todas sus partes.
- La leyenda tiene el grupo "Relaciones a la vista": cada trazo es un botón que enciende o apaga su capa para todo el
  grafo (`aria-pressed`), con la nota "Las de un documento se ven al pasar sobre él o al elegirlo."
- Durante la ingesta, una relación que llega en una capa apagada se dibuja con su entrada normal, queda un momento y se
  desvanece en 1,4 s.

**Fusión.** Las relaciones del mismo verbo entre los mismos dos documentos se dibujan como una sola arista. `remite_a` y
`parte_de` respetan el sentido (A remite a B y B remite a A son dos aristas); `trata_tema` y `pas` no. La arista guarda
la cuenta y los motivos distintos. El grosor se multiplica por 1 + 0,6 por log2 de la cuenta, con tope 3 (1,6 en `pas`;
`parte_de` no cambia). La ficha agrega la cuenta al título, "(3 relaciones)", y muestra hasta tres motivos; si hay más,
cierra con "y 2 motivos más". El total de relaciones de un nodo suma las cuentas sin las aristas agregadas por la app; el lector recibe
las relaciones del backend sin fundir.

**Etiquetas y prioridad.** Cada cuadro se arman las candidatas con su prioridad y se ubican de mayor a menor (empate: el
nodo más grande y luego el id):

| Prioridad | Etiqueta | Cuándo |
|---|---|---|
| 100 | Documento resaltado, con foco o bajo el puntero | Siempre, entera |
| 90 | Documento que lee un agente | Siempre, entera |
| 75 y 70 | Centro y documento vecino del resaltado o del puntero | Siempre |
| 60 | Centro de capítulo | Siempre |
| 40 | Rótulo "Faltan N" del racimo | Zoom menor a 2,2 |
| 35 | Parte de capítulo | Zoom 1,3 o más |
| 30 | Anexo (no portada) | Zoom 1,6 o más |
| 20 | Apéndice | Zoom 2,4 o más |
| 15 | Faltante | Zoom 2,2 o más |

Documentos sueltos y portadas solo tienen etiqueta como activos o vecinos. Un nodo atenuado por un resaltado no lleva
etiqueta, salvo el del foco. Cada etiqueta prueba sus lados en orden (derecha, izquierda, abajo, arriba; izquierda
primero si el nodo está en la mitad izquierda del anillo o en el 15 % derecho de la pantalla; el rótulo de faltantes
prueba abajo y arriba primero) y se queda en el primero que no choca con una etiqueta ya puesta, no tapa otro nodo y cabe
en el lienzo, a 6 px de pantalla del borde del nodo. La de un centro se mide desde fuera de sus satélites y no la
estorban sus propias partes. Si ningún lado sirve, la etiqueta no se dibuja. Las de prioridad 60 o más van igual al
primer lado que cabe en el lienzo aunque rocen un nodo, pero no pisan otra etiqueta; solo las de 90 o más se dibujan
aunque se encimen. En reposo el texto pierde el "Rev.0" final y se recorta a 34 caracteres con "…" (18 en un lienzo de
menos de 560 px con zoom menor a 1). En un lienzo ancho, el encuadre general deja lugar a las etiquetas de los centros;
en uno angosto no, y las que no caben se ocultan.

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
| 7. Comparación (a ciegas) | Corrida terminada y "Cómo se mide" | Titular con la conclusión, tres cifras, tabla por organismo con reales, barra, Argos, cobertura y precisión útil | Detalle del organismo seleccionado, observación real por observación real, con Completa, Parcial o No | Cifras apiladas y tabla sin columnas de barra |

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
| Sin JavaScript | Página estática con el mensaje de que Argos necesita JavaScript | |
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
| SAG: 15 observaciones reales, inkling 0 completas, 8 parciales, 7 no, cobertura 0,267, precisión útil 0,714, 14 observaciones | `prueba/loo_2149563100/evaluacion.md` (contraste previo, no una corrida de Argos) |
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
| `TablaComparacion` | Reales, barra, Argos, cobertura, precisión; colspan "por confirmar" |
| `Grafo` | `force-graph` con `nodeCanvasObject` para formas, `linkCanvasObject` para estilos, capa propia para burbujas, destellos y etiquetas; `linkDirectionalParticles` solo en aristas agente a documento |
| `MesaDeCarga` | Zona de soltar con marcas de corte; lista de archivos con estados |

Pruebas visuales mínimas al implementar: las nueve láminas en 1440 y 390 lado a lado con estas capturas, Tab completo
con foco visible, modo oscuro, reduced motion y la revisión reproducida con `?ritmo=10` desde un `eventos.jsonl` real.

## 12. Mapa e Iteración (Penco, mapa de muestra)

Anexo del 06-12-2026. Dos vistas nuevas dentro del sistema aprobado, solo para el caso Tierras Raras Penco (expediente
2161730166), con la geometría y las cifras de la demo de origen. El mapa y la iteración de Penco vienen de la demo de
Octavio Aguila, repo `hack-infra-gato-andino`. No cambia
ningún token: todo lo nuevo son alias de la sección 3.1 (`bocetos/mapa.css`). Láminas `bocetos/08-mapa.html` y
`bocetos/09-iteracion.html`; geometría en `bocetos/datos-argos.js` (capas de `demo-modulo/data.js` simplificadas a 0,4 m)
y dibujo en `bocetos/mapa-argos.js`, que fija la gramática del mapa igual que `grafo.js` fija la del grafo.

**Rótulo de honestidad, siempre visible** (borde punteado `.muestra`, como el de los ejemplos ilustrativos): "Mapa de
muestra. Real: geometría y cifras. Simulado: ICSARA y respuestas del titular." Dice qué es de muestra y qué es real sin
nombrar otra herramienta. Va en el pie del cajetín del mapa y en la cabeza de Hallazgos del mapa; en la barra superior
de la Iteración dice "Iteración de muestra" con el mismo detalle. En 390, abreviado a "Mapa de muestra" sobre el mapa e
"Iteración de muestra" sobre el grafo. Cada evento simulado de la bitácora lleva "simulado" en itálica junto al
organismo, y el hallazgo DGA reconstruido a mano lleva "Ilustrativo".

### 12.1 Qué es real y qué no

| Dato | Fuente | Estado |
|---|---|---|
| Bosque nativo de preservación EIA y Adenda, caminos EIA (33) y Adenda (KMZ 01-15), red hídrica, zonas de extracción | `demo-modulo/data.js` desde la cartografía pública del expediente | Real |
| 0,1 m y 15,9 m (caminos A a D a C290); 8 de 33 caminos a menos de 30 m; 14,1 m al rodal C159; 41,5 m solo contra la Adenda; 4,42 a 3,62 ha; 67,8 m | `R` de `data.js` y `solucion2-grafo/salida/sesion.json` | Real |
| Propuesta: tramo de 247 m, mueve 17,4 m (V3) y 16,3 m (V2), queda a 31,1 m, 0 cruces nuevos | Motor de la demo de origen (cálculo propio) | Real como cálculo; no es diseño del titular |
| Citas: "franja de seguridad desde el límite..." (EIA Cap. 1, pág. 91) y "para ciertos límites de los rodales CO41, C052, C156..." (CONAF, ORD. 18-EA/2025, pág. 3) | `sesion.json`, hechos con cita | Real |
| Observaciones de la iteración, ICSARA 1 y 2, respuestas del titular, Adenda 2 y RCA de la animación | `demo-interactivo/iteracion-mock.json` (50 eventos en 80 s) | Simulado |
| Hallazgos DGA (DGA-03 y siguientes) | Proyecto DGA reconstruido a mano en la demo de origen | Ilustrativo |
| La realidad tuvo 3 ICSARA y 3 Adendas; la animación tiene 2 rondas | `CASO.md` | Se dice en la ayuda de la vista |

### 12.2 Gramática del mapa

El mapa es un plano, no una imagen satelital: papel `hundido`, sin puntos de plotter (chocarían con el punteado del
bosque), capas en metros reales (el camino mide su ancho de plataforma, 16,2 m) y textos en píxeles fijos. Cada capa
reutiliza un significado que el sistema ya tiene; ninguna inventa color.

| Capa | Trazo | Token (alias en `mapa.css`) | Por qué |
|---|---|---|---|
| Bosque nativo de preservación, versión vigente | Relleno de puntos (r 1,35 px cada 7 px) sobre fondo verde al 20 %, borde 1,3 px | `--m-bosque` = `--o-conaf` | Verde de biodiversidad; es lo que CONAF cuida |
| Bosque del EIA que la Adenda ya no dibuja | Relleno verde al 8 %, borde punteado 4 y 3 | `--m-bosque-eia` | Sigue contando: Argos mide contra la unión de ambas versiones (B*) |
| Franja de 30 m | Rayado a 45 grados, 1,1 px cada 7 px | `--m-franja` = `linea-fuerte` | Neutra: es un compromiso, no una señal. Se dibuja como trazo de 60 m centrado en el borde del bosque, que tapa la mitad interior |
| Caminos existentes (versión vista) | Sólido, ancho real | `--m-camino` = `tinta` | La obra es tinta, como el documento |
| Caminos del EIA reemplazados | Contorno punteado 5 y 4, 1,2 px | `tinta-3` | Lo que ya no está, sin borrarlo |
| Red hídrica | Línea 1,6 px, puntas redondas | `--m-cauce` = `--o-dga` | Azul de aguas |
| Zonas de extracción | Relleno tinta al 6 %, borde punteado 5 y 3 | `--m-zona` | Contexto, nunca protagonista |
| Distancia que no cumple | Cota de 2,2 px con dos puntos y cifra en 17 px peso 700 | `hallazgo` | Bermellón significa problema; en el EIA, los caminos que fallan se rellenan en bermellón |
| Distancia que cumple, resuelto | La misma cota | `verificada` | Verde de verificada; se extiende de "cita verificada" a "medida verificada" (regla 3.4.1 ampliada solo en el mapa) |
| Tramo propuesto | Contorno hueco: borde `tinta` del ancho real, interior `superficie`, eje punteado 2 y 4 | `--m-propuesta` | Convención de plano para obra proyectada. Es forma, no color: no compite con bermellón, verde ni azul |
| Eje anterior del tramo | Punteado 6 y 4, 1,4 px | `tinta-3` | El antes queda visible bajo el después |
| Vértices movidos (V2, V3) | Aro vacío en la posición antigua, punto lleno en la nueva, filete `tinta-2` entre ambos | `tinta-2` | Muestra cuánto se mueve sin flechas |

**Selección.** Al elegir un hallazgo, sus objetos suben a una capa superior con un casco `superficie` de 7 px y todo lo
demás baja a opacidad 0,55 (en el grafo es 0,28; el mapa necesita más contexto). El encuadre se ajusta a la caja de esos
objetos con 95 m de margen y se corre para que el sujeto no quede bajo el cajetín. La selección nunca usa `foco`: el azul
de foco es del teclado.

**Rótulos sobre el mapa.** Source Sans 3 de 12 a 17 px, halo de 4 px del color del papel (`paint-order: stroke`), nunca
sobre un trazo. Por versión:

| Versión | Encuadre | Cifras sobre el mapa | Cajetín (abajo a la izquierda) |
|---|---|---|---|
| EIA, jun. 2024 | Caminos A a D y C290 | "0,1 m" en bermellón con aro, "caminos B, C y D a C290"; "Camino A" a "D"; "15,9 m a C290" | Caminos a menos de 30 m: 8 de 33; C290 9,64 ha |
| Adenda 1, mar. 2025 | Camino 10 y C159 | "14,1 m" en bermellón, "al rodal C159 del EIA; exige 30 m"; "Camino 10, Adenda 1"; "C159: 4,42 ha en el EIA, redibujado a 3,62 ha (C156)" en verde | 14,1 m de 30 (bermellón); 41,5 m solo contra la Adenda; 4,42 a 3,62 ha; camino A frente a C290 67,8 m (verde) |
| Propuesta (reparación sugerida) | Tramo de 247 m | "31,1 m" en verde, "cumple 30 m contra B*"; "mueve 17,4 m"; "tramo de 247 m" | 31,1 m de 30 (verde); mueve 17,4 m; 0 cruces nuevos con cauces; tramo 247 m |

El cajetín es la carátula del plano: borde `tinta`, filetes, cifras en 16 px peso 600 con `tabular-nums`, y el rótulo
de honestidad en el pie. Escala gráfica de 100 m y norte abajo a la derecha, junto a los controles de zoom.

### 12.3 Pestaña Mapa (lámina 08, momento: Adenda 1 con el camino 10 seleccionado)

1440, mismas tres columnas (296, mesa, 404):

- **Izquierda:** la carátula se mantiene (EIA 2161730166, REE Uno SpA, Biobío, Penco, rondas 3, caminos EIA 33, caminos a
  menos de 30 m 8 de 33 en bermellón). Debajo, **Capas del mapa**: la leyenda es la lista de capas, cada una con casilla
  (enciende y apaga), muestra del trazo y una línea de qué es ("cuenta igual: se mide contra ambas", "compromiso del
  titular, Cap. 1 pág. 91"). Las dos últimas filas (distancia que no cumple, tramo propuesto) no tienen casilla: son
  señales, no capas. Al final, "De dónde sale" con la fuente de la cartografía.
- **Centro:** pestañas Grafo, Mapa, ICSARA, Comparación arriba a la izquierda; selector de versión arriba a la derecha
  (`fieldset` con tres radios: "EIA jun. 2024", "Adenda 1 mar. 2025", "Propuesta reparación sugerida"; la activa en
  `tinta`, sin píldoras); el mapa ocupa toda la mesa; cajetín abajo a la izquierda; escala y zoom abajo a la derecha.
- **Derecha: Hallazgos del mapa** con cuenta, "en la Adenda 1", resumen (4 abiertos en bermellón, 2 resueltos en verde,
  gravedad por barras), filtros Todos, Abiertos, CONAF 5, DGA 1, y la lista de fichas. Cada ficha es la de la sección 5.1
  más tres piezas: **estado** a la derecha de la meta (aro vacío y "Abierto", o visto y "Resuelto en la Adenda 1" en
  verde), **medida** (cifra medida en bermellón o verde, "de 30 m exigidos", pista de 8 px con el tramo medido y una marca
  `tinta` de 2 px en lo exigido) y **propuesta** (bloque `hundido` con filete `tinta`, rótulo "Propuesta de reparación", texto
  y botón "Ver en Propuesta", que cambia la versión y encuadra el tramo). La ficha activa usa el borde `tinta` de 2 px.
  Fichas sin geometría escriben "Sin objeto en el mapa: falta el dato" y no encuadran nada.
- **Clic en un hallazgo:** la cámara del mapa va a la caja de sus objetos (`viewBox` interpolado 600 ms con la curva de
  salida); si el hallazgo es de otra versión, primero cambia la versión (fundido de capas 280 ms) y luego encuadra.
  Enter con foco en la ficha hace lo mismo; Esc vuelve al encuadre del proyecto.

390: la pestaña **Mapa entra en la barra inferior solo si el proyecto trae datos de mapa**; queda Grafo, Mapa,
Problemas, ICSARA (cuatro de 97,5 px, mismo alto de 60). Selector de versión a todo el ancho arriba (alto 44), rótulo
"Mapa de muestra" bajo él, mapa a pantalla completa con las cifras de la versión dibujadas (sin cajetín) y hoja
inferior con el hallazgo seleccionado (gravedad, CONAF, regla, estado, una línea y la medida). Tocar la hoja abre la
pestaña Problemas filtrada en los hallazgos del mapa.

### 12.4 Vista Iteración (lámina 09, momento: Adenda 2 aplicando la propuesta, 1:03 de 1:20)

Se entra desde "Ver iteración" en la barra superior de la pestaña Mapa; la barra cambia el riel de pasos por "Iteración
de la evaluación, Tierras Raras Penco" y ofrece "Volver a la corrida".

1440: rejilla de tres columnas (mapa 1fr, grafo 1fr, bitácora 404) y una fila inferior de 96 px con la línea de tiempo
bajo mapa y grafo. Sin carátula: el espacio es para ver los dos dibujos lado a lado.

- **Mapa:** el de la sección 12.2 en la versión que toca a la etapa, siempre encuadrado en el objeto del último evento.
  Arriba, el título del panel ("Mapa, Adenda 2 simulada") y una ficha con la cifra viva ("31,1 m de 30 exigidos", borde
  verde si cumple, bermellón si no).
- **Grafo de la evaluación:** mismos trazos que la sección 4, con seis tipos de nodo. Documento principal (EIA, Adenda,
  ICSARA, RCA): círculo `tinta` como el capítulo. Anexo u oficio: cuadrado con dos líneas. Obra: rombo `tinta`;
  reemplazada, rombo vacío punteado. Línea de base: círculo con el mismo punteado verde del bosque, o con la onda azul si
  es cauce (el nodo y la capa del mapa se reconocen por la misma muestra). Norma: cuadrado pequeño `tinta-3`. Compromiso:
  rectángulo rayado como la franja. Organismo: la burbuja de la sección 4.3 (CONAF, DGA; SEA y titular en las pizarras
  `#4B5D73` y `#62566E` de la familia). Aristas: `parte_de`, `remite_a` y la curva punteada de `trata_tema` para "exige";
  la autoría (organismo a su documento) en el color del organismo al 55 %. Observación abierta: línea bermellón de 1,5 px
  con punto y "N.º 8" a 62 % del recorrido; resuelta: verde punteada 5 y 3 con un sello de visto en el medio; la recién
  resuelta, verde sólida de 2,6 px con "N.º 9 resuelta".
- **Bitácora (derecha):** cabeza "Bitácora", "23 de 30 eventos", resumen (4 abiertas, 6 resueltas, más reciente arriba);
  lista agrupada por etapa con su cuenta. Cada evento: minuto, punto y nombre del organismo, "simulado" en itálica cuando
  corresponde, el texto (las observaciones en la voz del oficio, 15 px, con gravedad y N.º) y su efecto ("Resuelve N.º 9"
  en verde, "Abre CONAF-02: sin parcelas nuevas" en bermellón). El evento actual lleva el borde `tinta` de 2 px y
  `aria-current`; el siguiente aparece en `tinta-3` itálica con "sigue". Las etapas viejas se pliegan ("ICSARA 1, 9
  eventos; EIA, 23 eventos", Mostrar).
- **Línea de tiempo:** botón reproducir o pausar de 44 px en `tinta`; velocidad 1x, 2x, 4x como grupo de botones con
  `aria-pressed`; pista de seis tramos proporcionales a su duración (EIA 0:00 a 0:12, ICSARA 1 a 0:40, Adenda 1 a 0:52,
  ICSARA 2 a 1:00, Adenda 2 a 1:10, RCA a 1:20), hechos en `tinta`, el actual con su avance y nombre en negrita, cabezal
  `tinta` con punto; a la derecha "1:03 de 1:20" y la ayuda "Espacio pausa; flechas cambian de etapa". Clic en un tramo
  va al inicio de esa etapa.

390: el mapa arriba (318 px), una tira de 62 px con el último evento (organismo, minuto, texto en dos líneas) y el botón
Bitácora, el grafo debajo (encuadre en la mitad inferior, donde está el conflicto, etiquetas a 1,3 veces) y la línea de
tiempo fija abajo (128 px): pista completa con solo el nombre de la etapa actual, y debajo reproducir, velocidad y tiempo.
Bitácora abre como hoja a pantalla completa con "Volver a la iteración".

### 12.5 Coreografía de la iteración por etapa

Toda animación sale del evento de `iteracion-mock.json` que toca a ese segundo, nunca de un temporizador propio. A 2x
cada duración de la tabla se divide por dos; a 4x, por cuatro, salvo los encuadres de cámara, que nunca bajan de 300 ms.

| Etapa (tiempo) | Mapa | Grafo | Bitácora |
|---|---|---|---|
| EIA (0:00 a 0:12) | Versión EIA a encuadre del proyecto. Las capas entran en orden: zonas, bosque, franja, cauces, caminos (fundido 280 ms cada una, 120 ms entre ellas) | Entra el EIA; luego 8 anexos y 10 normas en ráfagas (sección 6: escala 0,6 a 1 y aros de entrada); a 0:10,8 las aristas "exige" | "Ingreso del EIA"; las fuentes se agrupan en una fila "8 fuentes, 10 normas" |
| ICSARA 1 (0:12 a 0:40) | Entra CONAF: los caminos que fallan pasan de `tinta` a bermellón con el destello de la sección 6 (anillo y dos aros); cota "0,1 m" y "15,9 m"; con DGA los cauces suben de opacidad y la cámara va al cruce | Burbujas CONAF y DGA con su oficio; cada observación dibuja su arista bermellón al objeto, con destello en el objeto | Cada observación entra arriba con fondo bermellón suave (sección 6), gravedad y N.º; "ICSARA 1 consolida 8 observaciones" cierra el grupo |
| Adenda 1 (0:40 a 0:52) | Cambio de versión: fundido cruzado EIA a Adenda 1 (520 ms); los caminos A a D quedan en contorno punteado; el bosque del EIA queda punteado bajo el de la Adenda; la cámara viaja al camino 10 | Entran la burbuja del titular y Adenda 1; las aristas de N.º 2, 3, 4 y 7 cambian de bermellón a verde punteado (300 ms) con su sello | "Resuelve N.º 2" en verde bajo cada respuesta |
| ICSARA 2 (0:52 a 1:00) | Aparece la cota "14,1 m" en bermellón entre el camino 10 y C159 con destello; el cajetín pasa a esas cifras | Nueva arista CONAF a Camino 10 en bermellón, N.º 9 | Observación N.º 9 arriba, fondo bermellón suave; "ICSARA 2 consolida 1 observación" |
| Adenda 2 (1:00 a 1:10) | El tramo de 247 m se interpola de su eje antiguo al propuesto (1.300 ms, curva de salida) y queda en contorno hueco; los vértices V2 y V3 dejan su aro; la cota pasa de 14,1 m bermellón a 31,1 m verde; la ficha de cifra cambia de borde | Entra Adenda 2 con aros; la arista N.º 9 pasa a verde sólido de 2,6 px con "N.º 9 resuelta" | "El tramo se mueve 17,4 m y queda a 31,1 m del bosque", "Resuelve N.º 9"; luego el verificador: "cumple CONAF-01" |
| RCA (1:10 a 1:20) | La cámara vuelve al encuadre del proyecto; el cajetín escribe "RCA favorable con condiciones (simulada)" | Entra el nodo RCA (círculo `tinta` con aro doble fijo, sin halo); las aristas abiertas que la RCA condiciona pasan a verde | Cierre: "Evaluación completa: RCA favorable con condiciones". Nada de brillos, confeti ni pulsos: el cierre es un sello, como en un expediente |

**Reduced motion:** cada evento salta a su estado final en el mismo cuadro: capas sin fundido, tramo sin interpolar,
cámara sin vuelo, destello reemplazado por el anillo bermellón fijo 2 s. La reproducción sigue avanzando por eventos (el
usuario puede igual reproducir), y el estado al terminar es idéntico.

### 12.6 Estados

| Estado | Aspecto | Foco después |
|---|---|---|
| Cargando geometría | Papel del mapa con el encuadre y el cajetín ya puestos; al centro "Cargando la cartografía del expediente" y la lista de capas con "Capas 3 de 7" y su pista; la columna de hallazgos muestra sus fichas sin medida ("midiendo") | Se mantiene |
| Sin datos de mapa | La pestaña Mapa no existe (ni en escritorio ni en la barra inferior, que vuelve a tres pestañas) y "Ver iteración" no aparece; no se muestra deshabilitada porque no es un estado que el usuario pueda cambiar | |
| Capa vacía en una versión | La fila de la capa escribe "sin datos en esta versión" en itálica `tinta-3` y su casilla queda deshabilitada | |
| Hallazgo sin geometría | "Sin objeto en el mapa: falta el dato"; clic no mueve la cámara | La ficha |
| Error de geometría | Franja `hundido` sobre el mapa: "No se pudo leer la cartografía (archivo). Los hallazgos siguen disponibles." y Reintentar | Reintentar |
| Iteración en pausa | Botón con triángulo y "Reproducir (espacio)"; el cabezal queda quieto | |
| Iteración terminada | El botón cambia a "Repetir"; la pista completa en `tinta`; la bitácora deja el último evento marcado | Repetir |
| Pestaña oculta | La iteración se pausa sola (`visibilitychange`) y no salta eventos al volver | |

### 12.7 Foco y teclado

- Selector de versión: grupo de radios; flechas cambian de versión y el mapa responde al instante.
- Mapa: elemento enfocable `role="application"`, nombre "Mapa del proyecto, versión Adenda 1". Con foco: + y - zoom, 0
  encuadra todo, flechas desplazan 10 % del encuadre, Tab sale. Lo que el mapa dice también está escrito en el cajetín y
  en las fichas: el mapa nunca es la única fuente de una cifra.
- Fichas de hallazgo: las de la sección 7.1 (j y k, Enter encuadra, Esc vuelve al encuadre general).
- Línea de tiempo: la pista es `role="slider"` con `aria-valuetext` ("Adenda 2, 1:03 de 1:20"). Con foco (contorno `foco`
  de 2 px separado 6 px, visible en la lámina): espacio reproduce o pausa, flecha derecha va al inicio de la etapa
  siguiente, flecha izquierda al inicio de la actual (o a la anterior si ya está al inicio), Inicio y Fin van a 0:00 y al
  cierre, 1, 2 y 4 cambian la velocidad. Los tramos son botones con `tabindex="-1"` y nombre "Ir a ICSARA 2" para el
  puntero y los lectores.
- Anuncios: la tira y la bitácora son `aria-live="polite"`, pero mientras se reproduce solo se anuncia el cambio de etapa
  y cada observación o resolución ("ICSARA 2. CONAF observa: camino 10 a 14,1 m de C159"), como máximo uno cada 4 s.

### 12.8 Piezas para el implementador

| Pieza | Nota |
|---|---|
| `MapaProyecto` | SVG con `viewBox` en metros (y invertida, como `data.js`); una capa `<g>` por fila de la tabla 12.2; patrones de puntos y rayado en `userSpaceOnUse` con tamaño en píxeles dividido por la escala; franja como trazo de 60 m; rótulos y cotas recalculados al cambiar la escala. Referencia: `bocetos/mapa-argos.js` |
| `SelectorVersion` | `fieldset` con tres radios; deshabilita Propuesta si los datos no traen reparación |
| `CajetinMapa` | Cifras por versión desde `R` y `sesion.json`; pie con el rótulo de honestidad |
| `CapasMapa` | Leyenda con casillas; estado por versión |
| `FichaHallazgoMapa` | `FichaProblema` más `Estado`, `Medida` (pista con marca de lo exigido) y `Propuesta`; datos de `sesion.json` (servicio, severidad, valor medido y requerido, propuesta, estado) |
| `GrafoEvaluacion` | Mismo `force-graph` con `nodeCanvasObject` para los seis tipos nuevos; aristas de observación según estado |
| `LineaDeTiempo` | Reloj propio que despacha los eventos de `iteracion-mock.json` según `t` y la velocidad; slider accesible |
| `Bitacora` | Lista agrupada por etapa, evento actual, siguiente y plegado |
| Datos | `datos-argos.js` es copia simplificada; la app lee las capas desde la salida importada de la demo de origen y no debe editar cifras a mano |

Capturas de este anexo en `bocetos/capturas/`:

| Momento | 1440 | 390 |
|---|---|---|
| 8. Mapa, Adenda 1, camino 10 seleccionado | `08-mapa-1440.png` | `08-mapa-390.png` |
| 9. Iteración, Adenda 2 aplicando la propuesta | `09-iteracion-1440.png` | `09-iteracion-390.png` |

Medido en las dos láminas a 390: ancho de documento igual al de la ventana, sin scroll lateral.
