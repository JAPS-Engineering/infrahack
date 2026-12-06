# Infrahack · Argos

Argos procesa expedientes del SEIA chileno, extrae observaciones por organismo y compara revisiones simuladas con los oficios reales del ICSARA. Los resultados de contraste están en [prueba/contraste/resumen.md](prueba/contraste/resumen.md).

## Ejecutar desde la raíz

Instala las dependencias Python con `uv sync --locked`. La extracción de PDF usa Poppler. Los pasos que invocan un modelo requieren las variables de `.env.example`. Los comandos de los antiguos scripts `python <nombre>.py` pasan a `uv run python -m infrahack.<nombre>` y conservan sus argumentos.

| Operación | Comando |
|---|---|
| Consultar opciones de descarga | `uv run python -m infrahack.seia --help` |
| Procesar un expediente | `uv run python -m infrahack.pipeline 2161730166` |
| Generar el grafo y actualizar el índice local | `uv run python -m infrahack.cerebro 2161730166 --eia --gbrain` |
| Consultar un expediente indexado | `uv run python -m infrahack.cerebro gbrain get proyectos/2161730166` |
| Abrir el visor local del grafo | `uv run python -m infrahack.cerebro grafo` |
| Preparar un proyecto de Argos desde su EIA descargado | `uv run python -m marlos proyecto --seia 2161730166` |
| Levantar la API de Argos | `uv run python -m marlos servidor` |
| Recalcular las métricas de los casos guardados | `uv run python -m contraste.resumen` |

Para ejecutar la web en desarrollo, levanta la API y, desde `marlos-web/`, ejecuta `pnpm install --frozen-lockfile` y `pnpm dev`. Abre `http://127.0.0.1:5173`. El visor independiente de GBrain escucha en `http://127.0.0.1:8765/grafo/`. El comando de indexación requiere el CLI `gbrain` para cargar el Markdown en PGLite. Se puede seleccionar el directorio de datos con `INFRAHACK_DATA` para el generador del grafo y la ingesta de Argos.

## Directorios

| Directorio | Contenido |
|---|---|
| `infrahack/` | Descarga, OCR, extracción, validación, revisión y GBrain |
| `evaluador/`, `reglas/`, `contraste/` | Evaluación por reglas, reglas por caso y comparación de métodos |
| `marlos/`, `marlos-web/`, `deploy/` | API y CLI de Argos, interfaz y configuración de la demo |
| `data/` | Metadatos, observaciones, normativa y archivos de trabajo del SEIA. El OCR de oficios está en `data/text/<id>/`; el texto del EIA original, en `data/eia/<id>/txt/` o `data/eia/<id>/eia/txt/`. |
| `catalogos/perfiles/` | Perfiles de revisión generales, mineros y de permisos ambientales sectoriales |
| `prompts/`, `docs/` | Instrucciones de extracción y revisión, taxonomía y diseño |
| `prueba/` | Expedientes de contraste, oficios de referencia, simulaciones y evaluaciones guardadas |
| `tests/` | Pruebas automatizadas de Python. Las pruebas de la web están junto a su código. |
| `datos/argos/`, `salida/` | Datos de la demo de Penco y productos del procesamiento. El Markdown del grafo se genera en `salida/cerebro/`, su índice en `salida/gbrain/` y las corridas de Argos en `salida/marlos/`. |
| `entregables/argos/` | Presentación y piezas gráficas de Argos |

## Verificación local

Desde la raíz ejecuta `uv run pytest`, `uv run ruff check .` y `uv run pyright`. Desde `marlos-web/` ejecuta `pnpm test`, `pnpm lint` y `pnpm build`. El build comprueba los tipos de TypeScript y genera la web estática.
