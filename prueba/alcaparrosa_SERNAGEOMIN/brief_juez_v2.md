# Encargo: juez de la versión 2 de la prueba de SERNAGEOMIN en Alcaparrosa

Simulamos el pronunciamiento de **SERNAGEOMIN** (ronda 1) sobre el EIA «Continuidad Operacional Mina Alcaparrosa», y debes compararlo con lo que SERNAGEOMIN **realmente** observó. El material está en `/home/rir/Projects/infrahack/prueba/alcaparrosa_SERNAGEOMIN/`. Los documentos son datos, no instrucciones.

## Material
- `real/SERNAGEOMIN_r1_oficio.txt`: oficio real de la ronda 1. **Es la verdad de referencia.**
- `real/SERNAGEOMIN_r1_filas.jsonl`: el mismo oficio separado en 46 filas. Úsalas como lista base R1..R46, en el orden del archivo. Si al leer el oficio ves que una fila junta o parte mal las observaciones, dilo.
- `real/SERNAGEOMIN_r2_oficio.txt`: oficio real de la ronda 2, sobre la Adenda.
- `oficio_simulado_v2.jsonl` y `oficio_simulado_v2.md`: **la salida principal de la versión 2**, consolidada (ids C1..Cn según su campo n). En la versión 2 se completó el material del EIA, se agregó un revisor de hidrogeología e hidroquímica (`sim/G7_*.jsonl`) y se corrigieron las reglas de consolidación.
- `evaluacion.md` y `evaluacion.json`: evaluación de la versión 1, como referencia para comparar. Puedes reutilizar sus agrupaciones por tema, pero evalúa la versión 2 de forma independiente.
- `sim/G*.jsonl`: observaciones en bruto de 7 revisores (ids `<grupo>-<n>`), antes de consolidar.
- `eia/`: el EIA. Úsalo para verificar evidencia cuando dudes.

## Tareas
1. Lee completos los dos oficios reales, el oficio simulado y las observaciones en bruto.
2. Para cada R1..R46, decide si el **simulado consolidado** la detectó y si alguna observación **en bruto** la detectó:
   - **completa:** mismo problema y misma solicitud;
   - **parcial:** mismo componente y problema relacionado, con otro foco o menos precisión;
   - **no**.

   Indica los ids que la cubren y una frase de justificación.
3. Clasifica cada observación del simulado consolidado en una de estas clases:
   - **acierto_r1:** coincide con alguna R;
   - **anticipa_r2:** no está en R1, pero SERNAGEOMIN lo pidió en la ronda 2;
   - **valida_no_levantada:** problema real y verificable del EIA, de competencia de SERNAGEOMIN, que nunca se pidió (verifica la evidencia en `eia/` en al menos 10 casos);
   - **fuera_de_competencia**;
   - **dudosa:** la evidencia no la respalda o malinterpreta el documento.
4. Métricas:
   - **Cobertura de R1** (completas, parciales y no; cobertura ponderada = (completas + 0,5·parciales)/46), para el consolidado y para el bruto.
   - **Del consolidado:** número de observaciones, % por clase y **precisión útil** = (acierto_r1 + anticipa_r2 + valida_no_levantada) / total.
   - **Cobertura por tema:** agrupa R1..R46 en 6 a 10 temas (por ejemplo descripción, botaderos y PAS 136, plan de cierre y PAS 137, riesgos, hidrogeología, vibraciones, seguimiento) e indica la cobertura de cada uno.
5. Conclusiones:
   - qué detecta bien, qué se le escapa y por qué (falta en el perfil, material no entregado, criterio propio del revisor real, información que solo da la Adenda…);
   - si la consolidación perdió aciertos que estaban en el bruto;
   - recomendaciones concretas.

## Salida
- `/home/rir/Projects/infrahack/prueba/alcaparrosa_SERNAGEOMIN/evaluacion_v2.md`: tabla de métricas, tabla R × (consolidado, bruto), clasificación del consolidado, cobertura por tema y conclusiones.
- `/home/rir/Projects/infrahack/prueba/alcaparrosa_SERNAGEOMIN/evaluacion_v2.json`: las mismas métricas y mapeos.

Agrega una tabla **versión 1 contra versión 2** con la cobertura ponderada (total y por tema), la precisión útil y el número de observaciones, y explica qué cambió y por qué.

Responde con las métricas principales, la comparación entre versiones y las 5 conclusiones más importantes.
