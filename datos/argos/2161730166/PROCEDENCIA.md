# Procedencia: mapa e iteración de Penco para el expediente 2161730166

Importado el 2026-12-06 11:37 con `python -m marlos argos importar` desde la demo de Octavio Aguila,
repositorio `octavioaguila/hack-infra-gato-andino` (privado), commit 7d311edf40584b2218961dd3060b525e5b04d30c 2026-12-06 11:34:43 -0300 octavioaguila.

| Archivo | Origen en la demo |
|---|---|
| `geometria.json` | `demo-modulo/data.js` |
| `sesion.json` | `solucion2-grafo/salida/sesion.json` |
| `iteracion.json` | `demo-interactivo/iteracion-mock.json` |

**Qué es real y qué es simulado** (según el README de la demo): real la geometría (cartografía pública del expediente)
y las cifras (0.1 m; 14.1 m al rodal C159;
4.42 a 3.62 ha; propuesta de máximo 17.38 m
que deja el camino a 31.09 m; tramo de 247 m) y los textos citados;
simulados la ronda ICSARA, las respuestas de la iteración (`iteracion.json` es un mock) y algunas reglas DGA.

No se copian las fuentes, los logos ni el código de la demo: Argos dibuja el mapa y la iteración con su propio sistema
de diseño. Resumen de la importación: 6 pasos, 52 hallazgos,
50 eventos en 80 s (EIA, ICSARA 1, Adenda 1, ICSARA 2, Adenda 2, RCA).
