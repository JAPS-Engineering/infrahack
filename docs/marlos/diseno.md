# Marlos: diseño del backend

Marlos recibe un EIA sin ICSARA, entrelaza sus documentos, lo revisa con un agente por organismo y consolida lo que
encuentran en un ICSARA. Este documento fija los contratos que cumplen el backend (`marlos/`), el frontend
(`marlos-web/`) y las pruebas. Plan aprobado el 06-12-2026.

## Requisitos
| Id | Requisito |
|---|---|
| R1 | Crear un proyecto desde PDFs subidos o desde un id del SEIA. |
| R2 | Con un id ya descargado, correr **a ciegas**: los agentes no ven oficios, ICSARA ni perfiles que incluyan ese proyecto. |
| R3 | Entrelazar los documentos del EIA con relaciones deterministas, cada una con su motivo. |
| R4 | Sugerir los organismos que aplican, con puntaje y motivos; el usuario puede cambiarlos. |
| R5 | Revisar con el motor elegido (inkling, Claude o Codex), un agente por organismo y grupo temático. |
| R6 | Ver en vivo qué documento lee cada agente y cada problema que encuentra. |
| R7 | Cada problema trae citas verificadas literalmente en su documento y página; si no, queda con confianza baja. |
| R8 | Consolidar un ICSARA ordenado por capítulo, con el organismo que formula cada observación. |
| R9 | En modo a ciegas, comparar el ICSARA generado con el real (cobertura y precisión). |
| R10 | Sin GPU: OCR por la API de visión de inkling. |

No funcionales: todo trabajo es reanudable y reproducible desde su registro de eventos; una corrida cancelada no deja
procesos vivos; el servidor escucha solo en 127.0.0.1; ninguna clave se escribe en eventos ni archivos versionados.

## Flujos
- **F1 Proyecto por id:** `POST /api/proyectos {seia_id, ciego}` → ingesta (copia el EIA, índice, páginas del cerebro)
  → entrelazado → selección de organismos. Cada paso emite eventos.
- **F2 Proyecto por PDFs:** `POST /api/proyectos` multipart → `pdftotext`, OCR si hace falta → igual que F1.
- **F3 Revisión:** `POST /api/proyectos/{p}/corridas {motor, organismos}` → agentes por grupo → hallazgos verificados
  → oficio por organismo → ICSARA → (a ciegas) evaluación.
- **F4 Reproducción:** abrir una corrida terminada reenvía su registro de eventos con su ritmo original o acelerado.

## Almacenamiento
```
salida/marlos/<proyecto>/                 <proyecto> = seia-<id> | <slug>-<uuid6>
  proyecto.json          origen, seia_id, ciego, nombre, sector, tipologia, region, comuna
  pdf/  eia/*.txt        texto por página separado por \f
  indice.json            {doc: {titulo, paginas, lineas_inicio[], capitulo, tipo}}
  enlaces.jsonl          {de, a, verbo, motivo}
  organismos.json        [{entidad, puntaje, motivos[], sugerido}]
  perfiles/              perfiles reconstruidos sin el proyecto (a ciegas)
  eventos.jsonl          eventos de la ingesta
  corridas/<AAAAMMDD-HHMMSS-motor>/
    corrida.json  eventos.jsonl  hallazgos.jsonl
    agentes/<ENT>/<GRUPO>/{eia/, perfil/, sim/}   carpeta aislada por copia
    organismos/<ENT>/oficio.{jsonl,md}
    icsara.{jsonl,md}  evaluacion/
```

## Eventos
Una línea JSON por evento: `{"id": n, "ts": "ISO", "tipo": "...", "datos": {...}}`. El `id` crece dentro de cada
archivo y es el `Last-Event-ID` del SSE.

| tipo | datos |
|---|---|
| `ingesta_estado` | `fase` (copia, texto, ocr, indice, enlaces, organismos, lista), `hecho`, `total` |
| `documento_agregado` | `doc`, `titulo`, `paginas`, `capitulo`, `tipo` (capitulo, anexo, apendice, otro), `faltante` |
| `enlace_agregado` | `de`, `a`, `verbo` (parte_de, remite_a, trata_tema, pas), `motivo` |
| `organismo_sugerido` | `entidad`, `puntaje`, `motivos[]`, `sugerido` |
| `corrida_estado` | `estado` (preparando, revisando, consolidando, evaluando, terminada, cancelada, error) |
| `agente_aparece` | `agente`, `entidad`, `grupo`, `docs[]` |
| `agente_lee` | `agente`, `doc`, `pag_ini`, `pag_fin` |
| `agente_busca` | `agente`, `patron` |
| `hallazgo` | ver «Hallazgo» |
| `agente_termina` | `agente`, `n`, `tokens`, `segundos`, `ok` |
| `oficio_listo` | `entidad`, `n` |
| `icsara_actualizado` | `version`, `por_capitulo` {capitulo: n} |
| `fuga_sospechosa` | `agente`, `ruta` |
| `uso` | `tokens`, `llamadas` |
| `error` | `donde`, `mensaje` |

### Hallazgo
```
{id, corrida, agente, entidad, grupo, motor, capitulo_icsara, componente, item_perfil, gravedad (alta|media|baja),
 tipo (omision|insuficiencia|inconsistencia|metodologia|medida|pas), pas, observacion,
 citas: [{doc, pagina, texto, verificada}], confianza (alta|media|baja)}
```
Una cita está verificada si su texto normalizado aparece en `doc`; la página es la del `\f` donde aparece. Un
hallazgo sin citas verificadas baja a confianza `baja` y la interfaz no dibuja su arista hacia el documento.

## API (FastAPI en 127.0.0.1:8770)
| Método y ruta | Entrada → salida |
|---|---|
| `POST /api/proyectos` | multipart `{nombre, archivos[]}` o JSON `{seia_id, ciego}` → `{proyecto}` |
| `GET /api/proyectos` | lista |
| `GET /api/proyectos/{p}` | `proyecto.json` + estado + organismos |
| `GET /api/proyectos/{p}/grafo` | `{nodes, links}` del EIA |
| `GET /api/proyectos/{p}/docs/{doc}/paginas/{n}` | texto de la página |
| `GET /api/proyectos/{p}/eventos` | SSE de la ingesta |
| `POST /api/proyectos/{p}/estimar` | `{motor, organismos}` → `{agentes, tokens, minutos}` |
| `POST /api/proyectos/{p}/corridas` | `{motor, organismos[], tope_grupos?}` → `{corrida}` |
| `GET /api/proyectos/{p}/corridas/{c}` | `corrida.json` (estado, agentes, hallazgos, uso) |
| `GET /api/proyectos/{p}/corridas/{c}/eventos` | SSE; `Last-Event-ID` reanuda; `?ritmo=1|10|0` reproduce |
| `POST /api/proyectos/{p}/corridas/{c}/cancelar` | |
| `GET /api/proyectos/{p}/corridas/{c}/hallazgos` | hallazgos verificados |
| `GET /api/proyectos/{p}/corridas/{c}/icsara?formato=md|json` | ICSARA consolidado |
| `GET /api/proyectos/{p}/corridas/{c}/evaluacion` | métricas a ciegas (tras `python -m marlos evaluar`) |

Servidor: `python -m marlos servidor` (127.0.0.1:8770); sirve también `marlos-web/dist` si existe.

## Motores
`Motor.revisar(tarea, emitir, cancelado)`; `tarea` trae organismo, perfil, archivos del grupo, carpeta aislada y
contexto del proyecto. Un observador común sigue `sim/<GRUPO>.jsonl` y emite cada hallazgo al escribirse.

| Motor | Ejecución | De dónde sale `agente_lee` |
|---|---|---|
| inkling | chat por trozos con `[[doc= pag=]]`; semáforo global de 6 | el trozo enviado |
| claude | `claude -p --output-format stream-json --verbose` con Read, Grep, Glob y Write | `tool_use` Read y Grep, con `indice.json` |
| codex | `codex exec --json -s workspace-write -C <carpeta>` | comandos `sed`, `cat`, `head`, `nl`, `rg` |
| falso | guion grabado con retardos | el guion |

## Decisiones
- FastAPI en vez de stdlib: subidas grandes, SSE reanudable y OpenAPI para tipar el frontend.
- Eventos en archivo en vez de memoria: reanudación, reproducción y pruebas sin servidor.
- Carpeta aislada por copia, no enlace: Claude y Codex pueden seguir enlaces simbólicos fuera de ella.
- Selección de organismos determinista con motivos: el usuario entiende y corrige por qué aparece cada agente.
