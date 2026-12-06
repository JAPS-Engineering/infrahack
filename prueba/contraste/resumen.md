# Contraste: reglas deterministas frente a revisor LLM

Juicio a ciegas (el juez ve A/B/C); las métricas las calcula `contraste/resumen.py`. Cobertura ponderada = (completas + 0,5·parciales)/N reales de la ronda 1. Precisión útil = (acierto_r1 + anticipa_r2 + valida_no_levantada)/observaciones del método. Citas literales = evidencias entre comillas que aparecen tal cual en el EIA.

## Cierre Operacional Mina Cardenilla (cardenilla, N = 15 observaciones reales)

| Método | Obs. | Completas | Parciales | No | Cobertura pond. | Precisión útil | Citas literales |
|---|---|---|---|---|---|---|---|
| reglas (C) | 30 | 6 | 1 | 8 | 0.433 | 0.533 | 6/6 (100.0 %) |
| revisor_claude (B) | 135 | 9 | 6 | 0 | 0.8 | 0.963 | 122/168 (72.6 %) |
| revisor_inkling (A) | 14 | 0 | 8 | 7 | 0.267 | 0.571 | 11/12 (91.7 %) |
