# Resumen de métricas del revisor simulado

| Prueba | Versión | Obs. reales R1 | Obs. simuladas | Completas | Parciales | No | Cobertura ponderada | Precisión útil |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Continuidad_Operacional_Mina_Alcaparrosa_SERNAGEOMIN | v1 | 46 | 64 | 21 | 22 | 3 | 69.6 | 93.8 |
| Optimizaci_n_y_Continuidad_Operacional_M_DGA | v1 | 76 | 81 | 39 | 29 | 8 | 70.39 | 95.06 |
| Proyecto_Minero_Arqueros_SERNAGEOMIN | v1 | 71 | 63 | 9 | 38 | 24 | 39.44 | 96.83 |
| Proyecto_Minero_Arqueros_SERNAGEOMIN | claude | 71 | 63 | 29 | 25 | 17 | 58.45 | 80.95 |

Media: cobertura 59.5 %, precisión útil 91.7 % (4 pruebas).
## Calibración del juez en Arqueros (mismo oficio simulado, revisores y consolidador de Codex)

| Juez | Completas / parciales / no | Cobertura ponderada | Criterio estricto | Precisión útil | PAS |
|---|---|---:|---:|---:|---:|
| Codex (`evaluacion.json`) | 9 / 38 / 24 | 39,4 % | 39,4 % | 96,8 % | 35 % |
| Claude a ciegas (`evaluacion_claude.json`) | 29 / 25 / 17 | 58,5 % | 49,3 % | 81,0 % | 55 % |

Lectura: unos 10 puntos de la diferencia son el criterio literal del juez de Codex (cobertura estricta de Claude: 49 %) y
unos 9 la distinta lectura de qué es «mismo problema». Las precisiones se invierten: Claude es más duro con lo que es de la
DGA (PAS 155/157, aguas superficiales). Con el criterio de las pruebas anteriores, Arqueros queda en 58 %, por debajo de
Alcaparrosa (70 %) y Candelaria (70 %): lo que falta es casi todo forma y cumplimiento normativo (D.S. 248, D.S. 132/72,
capacitaciones, detección de fugas, tablas del cap. 8). Para comparar pruebas, usar siempre el mismo juez.
