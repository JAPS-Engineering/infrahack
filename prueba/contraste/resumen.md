# Contraste: reglas deterministas frente a revisor LLM

Juicio a ciegas (el juez ve A/B/C); las métricas las calcula `contraste/resumen.py`. Cobertura ponderada = (completas + 0,5·parciales)/N reales de la ronda 1. Precisión útil = (acierto_r1 + anticipa_r2 + valida_no_levantada)/observaciones del método. Citas literales = evidencias entre comillas que aparecen tal cual en el EIA.

## Cierre Operacional Mina Cardenilla (cardenilla, N = 15 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (C) | 16 | 3 | 2 | 10 | 0.267 | 0.5 | 6/6 (100.0 %) |
| revisor_claude (B) | 135 | 9 | 6 | 0 | 0.8 | 0.978 | 122/168 (72.6 %) |
| revisor_inkling (A) | 14 | 0 | 7 | 8 | 0.233 | 0.5 | 11/12 (91.7 %) |

## Continuidad Operacional Mina Alcaparrosa (alcaparrosa, N = 46 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (B) | 13 | 1 | 2 | 43 | 0.043 | 0.231 | 19/19 (100.0 %) |
| revisor_claude (A) | 39 | 13 | 14 | 19 | 0.435 | 0.872 | 74/111 (66.7 %) |
