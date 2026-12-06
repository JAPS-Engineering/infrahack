# Evaluador simulado con reglas deterministas

Implementa el método «el LLM propone, el verificador decide» (Wu, Nousias y Borrmann, *Design Healing*, 2025) para la
evaluación ambiental simulada del SEIA: ingreso → ICSARA → Adenda → PAC.

| Paso | Módulo | LLM | Código |
|---|---|---|---|
| 0. Reglas | `reglas.py` | Propone reglas desde observaciones reales de **otros** proyectos | Valida el esquema, exige precedentes reales (≥ 2 proyectos o norma citada) y saca el expediente evaluado (sin fuga) |
| 1. Datos `x` | `extraer_x.py` | Extrae cada atributo con cita y página | Descarta toda cita que no esté literal en el texto (el dato queda `null`) |
| 2. Chequeo | `chequear.py` | — | `s = λ·|v − v*|/|v*|`; estados `cumple`, `falla`, `falta_dato`, `requiere_juicio` y `no_aplica` |
| ICSARA | `icsara.py` | Redacta cada observación | Decide cuáles van, deduplica por dato y ordena por gravedad y \|s\| |
| Adenda | `adenda.py` | (extrae `x'` de la Adenda real) | Reemplaza los datos nuevos, no acepta achicar la línea de base sin muestreo (B*) y re-chequea todo |
| PAC | `pac.py` | Clasifica cada observación ciudadana por regla | Mide la cobertura y los puntos ciegos |
| Reparación | `reparar/` | Formaliza el manual del consultor en operaciones | Grafo, Morris (SALib), LHS condicionado y distancia euclidiana; cajón dimensionado (`hidraulica.py`) |
| Ciclo | `ciclo.py` | — | Registro por iteración (`ciclo.jsonl`) con huella reproducible |

## Uso

```bash
export LLM_BACKEND=claude          # o inkling (OPENAI_BASE_URL / OPENAI_API_KEY en .env)
uv run python -m evaluador.reglas SAG --excluir 2149563100 --salida reglas/cardenilla
uv run python -m evaluador.ciclo --entidad SAG --reglas reglas/cardenilla/SAG.json \
    --docs prueba/loo_2149563100/eia --salida salida/metodo/cardenilla
uv run python -m evaluador.reparar.penco            # reparación geométrica sobre el expediente real
uv run python -m contraste.preparar && uv run python -m contraste.resumen
```

Las respuestas del LLM se guardan en `salida/cache_llm/` (no versionado): repetir una corrida da el mismo resultado y no
cuesta nada. Pruebas: `uv run pytest`; lint: `uv run ruff check .`; tipos: `uv run pyright`.

## Real frente a supuesto

- Penco: las obras (Anexo 1-2), los 9 rodales de bosque de preservación (36,29 ha, Anexo 3B-17), la red hídrica, las cuencas
  y los atraviesos de la Adenda (Anexo D) son **reales**. q = 6,99 m³/s/km² viene del documento del equipo, v_adm = 4,0 m/s
  es **ilustrativo**, y el área de una cuenca es ilustrativa (0,9 km²) cuando el cruce cae fuera de las cuencas de la Adenda.
- Las reglas `criterio` no se chequean: salen como preguntas (`--con-juicio`).
