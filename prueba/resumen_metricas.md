# Resumen de métricas del revisor simulado

| Prueba | Versión | Obs. reales R1 | Obs. simuladas | Completas | Parciales | No | Cobertura ponderada | Precisión útil |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Continuidad_Operacional_Mina_Alcaparrosa_SERNAGEOMIN | v1 | 46 | 64 | 21 | 22 | 3 | 69.6 | 93.8 |
| Optimizaci_n_y_Continuidad_Operacional_M_DGA | v1 | 76 | 81 | 39 | 29 | 8 | 70.39 | 95.06 |

Media: cobertura 70.0 %, precisión útil 94.4 % (2 pruebas).

## Pruebas anteriores (otra versión del método, como referencia)

| Prueba | Revisor | Obs. reales | Cobertura ponderada | Precisión útil |
|---|---|---:|---:|---:|
| Cardenilla, SAG (`prueba/loo_2149563100`) | Claude (5 subagentes) | 15 | 80,0 % | 95,5 % |
| Alcaparrosa, SERNAGEOMIN v1 (`prueba/alcaparrosa_SERNAGEOMIN`) | Claude, material incompleto | 46 | 46,7 % | 94,9 % |
| Alcaparrosa, SERNAGEOMIN v2 (`prueba/alcaparrosa_SERNAGEOMIN`) | Claude + revisor hidrogeológico | 46 | 71,7 % | 96,2 % |

## Costo medido (agentes de Codex, `codex_uso.json`)

| Prueba | Agentes | Tokens Codex | Tiempo de agente (suma) |
|---|---:|---:|---:|
| Continuidad_Operacional_Mina_Alcaparrosa_SERNAGEOMIN | 9 | 1,653,712 | 55 min |
| Optimizaci_n_y_Continuidad_Operacional_M_DGA | 8 | 1,584,727 | 53 min |

Jueces: subagentes de Claude (otra familia de modelos que los revisores, para evitar sesgo propio).
