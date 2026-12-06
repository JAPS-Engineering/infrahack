# Contraste: reglas deterministas frente a revisor LLM

Juicio a ciegas (el juez ve A/B/C); las métricas las calcula `contraste/resumen.py`. Cobertura ponderada = (completas + 0,5·parciales)/N reales de la ronda 1. Precisión útil = (acierto_r1 + anticipa_r2 + valida_no_levantada)/observaciones del método. Citas literales = citas completas presentes en el EIA al normalizar acentos, puntuación y espacios.

## Continuidad Operacional Mina Alcaparrosa (alcaparrosa, N = 46 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (B) | 13 | 1 | 2 | 43 | 0.043 | 0.231 | 19/19 (100.0 %) |
| revisor_claude (A) | 39 | 13 | 14 | 19 | 0.435 | 0.872 | 74/111 (66.7 %) |

## Cierre Operacional Mina Cardenilla (cardenilla, N = 15 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (C) | 16 | 3 | 2 | 10 | 0.267 | 0.5 | 6/6 (100.0 %) |
| revisor_claude (B) | 135 | 9 | 6 | 0 | 0.8 | 0.978 | 114/168 (67.9 %) |
| revisor_inkling (A) | 14 | 0 | 7 | 8 | 0.233 | 0.5 | 10/12 (83.3 %) |

## Extracción de Arcillas para Concentrado de Tierras Raras (Penco) (penco, N = 71 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (B) | 16 | 0 | 4 | 67 | 0.028 | 0.312 | 25/25 (100.0 %) |
| reglas_geo (C) | 21 | 2 | 5 | 64 | 0.063 | 0.429 | 30/30 (100.0 %) |
| revisor_claude (A) | 58 | 30 | 31 | 10 | 0.641 | 0.914 | 42/60 (70.0 %) |
