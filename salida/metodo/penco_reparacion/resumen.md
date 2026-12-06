# Reparación automática en Penco (geometría real del expediente)

- Bosque de preservación: 9 rodales, 36.29 ha (EIA, Anexo 3B-17).
- Red hídrica de referencia: 429 tramos (Adenda, Anexo D). Atraviesos declarados en la Adenda: 16.
- Obras del EIA a menos de 30 m del bosque (polígonos): 10.
- Supuestos: q = 6.99 m³/s/km² (documento del equipo), v_adm = 4.0 m/s (ilustrativo).
- Tiempo: 116 s.

| Obra | Fija | Iteraciones | Estado final | H (m) | Dist. final al bosque (m) | Adenda real: dist. bosque / cruza red |
|---|---|---|---|---|---|---|
| O0017 Tramo referencial Ruta 152 | sí | 1 | requiere decisión del diseñador: obra existente fija (no se puede mover) | 0.0 | 3.35 | 221.2 / False |
| O0018 Caminos Existentes Sin Intervención | sí | 1 | requiere decisión del diseñador: obra existente fija (no se puede mover) | 0.0 | 0.13 | 14.2 / True |
| O0019 Caminos Existentes con Ampliación | no | 1 | requiere decisión del diseñador: conflicto de topología: el empalme con O0018 Caminos Existentes Sin Intervención, O0026 Caminos Proyectados, O0049 Caminos Proyectados está a 0.1 m del bosque; ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme) | 0.0 | 0.12 | 14.2 / True |
| O0020 Caminos Existentes con Ampliación | no | 3 | todas las reglas cumplen | 46.74 | 30.62 | 120.1 / False |
| O0021 Caminos Existentes con Ampliación | no | 1 | requiere decisión del diseñador: conflicto de topología: el empalme con O0018 Caminos Existentes Sin Intervención, O0027 Caminos Proyectados está a 0.1 m del bosque; ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme) | 0.0 | 0.09 | 71.6 / False |
| O0036 Caminos Existentes con Ampliación | no | 2 | todas las reglas cumplen | 24.45 | 30.67 | 30.0 / False |
| O0041 Caminos Existentes con Ampliación | no | 1 | requiere decisión del diseñador: conflicto de topología: el empalme con O0040 Caminos Proyectados, O0042 Caminos Proyectados está a 0.1 m del bosque; ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme) | 0.0 | 0.02 | 52.7 / False |
| O0042 Caminos Proyectados | no | 1 | requiere decisión del diseñador: conflicto de topología: el empalme con O0041 Caminos Existentes con Ampliación, O0043 Caminos Existentes con Ampliación está a 1.4 m del bosque; ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme) | 0.0 | 0.01 | 52.7 / False |
| O0043 Caminos Existentes con Ampliación | no | 1 | requiere decisión del diseñador: conflicto de topología: el empalme con O0042 Caminos Proyectados, O0044 Caminos Proyectados está a 9.2 m del bosque; ningún desvío que conserve el empalme cumple CONAF-01 (cambiar alcance o reubicar el empalme) | 0.0 | 9.22 | 52.7 / False |
| O1027 Victoria Norte | no | 1 | requiere decisión del diseñador: sin alternativa factible para CONAF-01 | 0.0 | 0.9 | 30.2 / False |

## O0017 · Tramo referencial Ruta 152

- Iteración 1: CONAF-01=falla (s=-0.89), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla

## O0018 · Caminos Existentes Sin Intervención

- Iteración 1: CONAF-01=falla (s=-1.00), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple

## O0019 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-1.00), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla

## O0020 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-0.47), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla
  - Operación A (desplazar, llm: Desviar el trazado el mínimo posible para sacarlo de la franja de protección del bosque nativo de preservación, sin tocar los empalmes con caminos existentes ni la planta. No se modifica el bosque de la línea de base: reducirlo solo valdría con parcelas y muestreo nuevos.): aplicada; Morris 390 evaluaciones, 0 variables descartadas; 60 alternativas probadas, 15 válidas; elegida H = 46.74 m, distancia 30.62 m
- Iteración 2: CONAF-01=cumple (s=0.02), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla
  - Operación A (rodear, llm: Rodear la cabecera de la quebrada para que el camino deje de interceptar la línea de flujo. Solo es válido si el rodeo no entra a otra franja de protección (por ejemplo, la de bosque nativo) ni alarga el camino sin sentido.): inviable: 0 de 4000 alternativas cumplen todas las reglas; Morris 390 evaluaciones, 0 variables descartadas; 4000 alternativas probadas, 0 válidas
  - Operación B (atravieso, llm: Proyectar una obra de atravieso (cajón o alcantarilla) en el punto de cruce, dimensionada para la crecida de diseño de T = 100 años e incluida en el PAS 156. Se intenta cuando rodear la cabecera no es factible.): aplicada; cajón 1.3×1.3 m (Q=6.29 m³/s, A=0.9 km² 0,9 km² (ilustrativo), v=3.72 m/s); cajón 1.8×1.8 m (Q=11.69 m³/s, A=1.672 km² cuenca de la Adenda (real), v=3.61 m/s); cajón 0.3×0.3 m (Q=0.26 m³/s, A=0.037 km² cuenca de la Adenda (real), v=2.9 m/s)
- Iteración 3: CONAF-01=cumple (s=0.02), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple

## O0021 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-1.00), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla

## O0036 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-0.35), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple
  - Operación A (desplazar, llm: Desviar el trazado el mínimo posible para sacarlo de la franja de protección del bosque nativo de preservación, sin tocar los empalmes con caminos existentes ni la planta. No se modifica el bosque de la línea de base: reducirlo solo valdría con parcelas y muestreo nuevos.): aplicada; Morris 330 evaluaciones, 0 variables descartadas; 60 alternativas probadas, 21 válidas; elegida H = 24.45 m, distancia 30.67 m
- Iteración 2: CONAF-01=cumple (s=0.02), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple

## O0041 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-1.00), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla

## O0042 · Caminos Proyectados

- Iteración 1: CONAF-01=falla (s=-1.00), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple

## O0043 · Caminos Existentes con Ampliación

- Iteración 1: CONAF-01=falla (s=-0.69), FORMA-01=cumple, TOPO-01=cumple, DGA-03=cumple

## O1027 · Victoria Norte

- Iteración 1: CONAF-01=falla (s=-0.97), FORMA-01=cumple, TOPO-01=cumple, DGA-03=falla
  - Operación A (desplazar, llm: Desviar el trazado el mínimo posible para sacarlo de la franja de protección del bosque nativo de preservación, sin tocar los empalmes con caminos existentes ni la planta. No se modifica el bosque de la línea de base: reducirlo solo valdría con parcelas y muestreo nuevos.): inviable: 0 de 150 alternativas cumplen todas las reglas; Morris 1350 evaluaciones, 22 variables descartadas; 150 alternativas probadas, 0 válidas
