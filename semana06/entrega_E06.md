# Registro E06 — Semana 6 NoSQL (Unidad de Emprendimiento SENA)

Aprendiz / equipo: Juan Londoño  Fecha: 2026-12-02  Versión MongoDB y mongosh: 9.0.2 / 2.13.0
Base y escenario: `emprendimiento_sena_s06` en `localhost:27017` (instancia local, sin credenciales en los comandos) · escenarios `control` y `ref`
Commit o ruta reproducible: `semana06/scripts/03_mis_pipelines.js` · commit: fefec62

Hallazgo P05 / cambio / consulta de regresión / resultado:
- **Hallazgo:** la consulta C04 (`scripts/03_consultas_aprendiz.js`) filtraba "octubre 2026" con límites UTC (`2026-10-01T00:00Z` a `2026-11-01T00:00Z`). En Bogotá (UTC-5), octubre local empieza a las `05:00Z`.
- **Efecto:** una cita del 30 sep a las 22:00 en Bogotá (`2026-10-01T03:00Z`) se contaba como octubre, y una del 31 oct a las 21:00 en Bogotá (`2026-11-01T02:00Z`) quedaba fuera.
- **Cambio:** límites `2026-10-01T05:00:00Z` a `2026-11-01T05:00:00Z` en C04.
- **Regresión:** `semana06/scripts/04_regresion_p05.js`. Ejecutada el 2026-12-02: sobre `emprendimiento_sena_lab` la salida no cambia (antes y después: ASE-016, 018, 020, 022 y 024; `mismaSalida: true`). En los casos de borde con `$documents`, antes salía `["BORDE-1"]` (incorrecto) y después sale `["BORDE-2"]` (correcto), tal como se predijo.
- **Mejora del README:** la estructura documentada no coincidía con los archivos reales (`recursos.ejson.json` → `recursos_raw` / `recursos_limpios`; `05_consultas_diagnostico.png` → `05_consultas_parte1..4.png`; faltaban `01_preparar.js`, `02_diagnosticar.js`, `03_cargar_limpios.js` y `06_preparar_importacion.js`). Se corrigió y se añadió la sección de la semana 6.

## Fichas de indicador

### R01 — Asesorías realizadas por mes y sector
- **Pregunta de negocio:** ¿cómo se distribuyen las atenciones realizadas por mes y por sector de la iniciativa al momento de la atención?
- **Fuente y campo temporal:** `s06_<esc>_asesorias` · `fecha_realizacion`
- **Población y unidad:** asesorías con `estado: "realizada"` · unidad: una asesoría (no se expanden temas)
- **Inicio, corte, zona e inclusividad:** desde `2026-09-01T05:00Z` inclusive hasta `2026-10-06T13:00Z` exclusivo; mes derivado en `America/Bogota`
- **Agrupación y orden:** (mes local, `iniciativa_snapshot.sector`) · orden mes ↑, sector ↑
- **Conteo o fórmula:** `$sum: 1` por asesoría
- **Denominador:** no aplica
- **Política de ausencias:** sin sector en el snapshot → `sin_sector`
- **Salida y limitación:** `{mes, sector, asesorias}`. Mide volumen de atención, no éxito de la iniciativa; usa el sector histórico, no el actual.

### R02 — Iniciativas con más asesorías
- **Pregunta de negocio:** ¿qué iniciativas concentran más citas en la agenda del período?
- **Fuente y campo temporal:** `s06_<esc>_asesorias` + `s06_<esc>_iniciativas` · `fecha_programada`
- **Población y unidad:** estado `programada` o `realizada` · unidad: una asesoría aporta 1 a su `iniciativa_id`
- **Inicio, corte, zona e inclusividad:** `fecha_programada` en [inicio, corte)
- **Agrupación y orden:** por `iniciativa_id`; conteo ↓, ID ↑; top 5 (se limita antes del `$lookup`)
- **Conteo o fórmula:** `$sum: 1`
- **Denominador:** no aplica
- **Política de ausencias:** si la iniciativa no existe, se conserva la fila con `nombre: "Sin coincidencia"` y `coincide: false` (`preserveNullAndEmptyArrays`)
- **Salida y limitación:** `{iniciativa_id, nombre, coincide, asesorias}`. Indica carga registrada en la agenda, no éxito. El nombre es el actual de la ficha.

### R03 — Pendientes vencidas al corte
- **Pregunta de negocio:** ¿qué citas siguen programadas aunque su fecha ya pasó?
- **Fuente y campo temporal:** `s06_<esc>_asesorias` · `fecha_programada`
- **Población y unidad:** `estado: "programada"` en la foto al corte · unidad: una asesoría
- **Inicio, corte, zona e inclusividad:** sin límite inferior; `fecha_programada < corte` (estricto). Una cita igual al corte no está vencida.
- **Agrupación y orden:** sin agrupación; `fecha_programada` ↑, `asesoria_id` ↑
- **Conteo o fórmula:** `atraso_horas = (corte − fecha_programada) / 3 600 000`
- **Denominador:** no aplica
- **Política de ausencias:** sin `fecha_programada` de tipo Date no entra (el filtro de rango solo compara Date)
- **Salida y limitación:** `{asesoria_id, iniciativa_id, fecha_programada, atraso_horas}`. Es foto al corte; no reconstruye estados anteriores ni mide retraso de citas ya cerradas.

### R04 — Duración media de realizadas
- **Pregunta de negocio:** ¿cuánto dura en promedio una atención con cierre conocido?
- **Fuente y campo temporal:** `s06_<esc>_asesorias` · `fecha_realizacion` (inicio) y `fecha_fin` (cierre)
- **Población y unidad:** misma cohorte que R01 · unidad: una asesoría con cierre válido
- **Inicio, corte, zona e inclusividad:** cohorte en [inicio, corte); cierre válido si es Date y `fecha_realizacion ≤ fecha_fin ≤ corte`
- **Agrupación y orden:** un solo grupo (`_id: null`)
- **Conteo o fórmula:** minutos = `(fecha_fin − fecha_realizacion) / 60 000`; `total_min = Σ`, `media_min = Σ / n_valida`
- **Denominador:** `n_valida` (no la población completa)
- **Política de ausencias:** excluye cierre ausente, de tipo incorrecto, anterior al inicio o posterior al corte. Se listan en `excluidas`. Sin cohorte no sale fila ("sin datos"); con cohorte pero `n_valida = 0`, `media_min` es null.
- **Salida y limitación:** `{poblacion, n_valida, excluidas, total_min, media_min}`. Los cierres son ficticios; el promedio describe la muestra válida, no toda la población.

## Predicción manual previa (escenario control)

Corte `2026-10-06T13:00Z` = 08:00 Bogotá. Hora local = UTC − 5.

| ID | R01 mes y sector o motivo | R02 aporte o motivo | R03 decisión y atraso | R04 minutos o motivo |
|---|---|---|---|---|
| CTL-01 | 2026-09 · alimentos (04:30Z = 30 sep 23:30 local; en UTC sería octubre) | +1 a CTL-I-A | No: está realizada | 30 min (04:30Z → 05:00Z) |
| CTL-02 | 2026-10 · alimentos (05:00Z = 1 oct 00:00 local) | +1 a CTL-I-A | No: está realizada | 60 min (05:00Z → 06:00Z) |
| CTL-03 | 2026-10 · economia_circular | +1 a CTL-I-B | No: está realizada | Excluida: sin `fecha_fin` |
| CTL-04 | 2026-10 · tecnologia (sector del snapshot) | +1 a CTL-I-X (sin ficha) | No: está realizada | Excluida: cierre 12:45Z anterior al inicio 13:00Z |
| CTL-05 | No: está programada | +1 a CTL-I-B (12:59:59Z < corte) | **Sí**: vencida, atraso 1 s = 0,000278 h | No: no está realizada |
| CTL-06 | No: está programada | No: igual al corte (corte exclusivo) | No: igual al corte, aún no vence | No: no está realizada |
| CTL-07 | No: está cancelada | No: está cancelada | No: está cancelada | No: no está realizada |
| CTL-08 | No: está programada | No: posterior al corte | No: posterior al corte | No: no está realizada |

**Salidas esperadas en control:**
- **R01** (4 filas, mes ↑ y sector ↑): 2026-09/alimentos 1 · 2026-10/alimentos 1 · 2026-10/economia_circular 1 · 2026-10/tecnologia 1
- **R02** (3 filas): CTL-I-A "Laboratorio Circular" 2 · CTL-I-B "Huerta Urbana" 2 · CTL-I-X "Sin coincidencia" (coincide: false) 1. El empate en 2 se resuelve por ID ↑.
- **R03** (1 fila): CTL-05 · CTL-I-B · 2026-10-06T12:59:59Z · 0,000278 h
- **R04:** población 4 · n válida 2 · excluidas [CTL-03, CTL-04] · total 90 min · media 45 min (dividir por 4 daría 22,5, que responde otra pregunta)

**Salidas esperadas en ref:**
- **R01** (3 filas): 2026-09/alimentos 6 · 2026-09/economia_circular 4 · 2026-09/tecnologia 5
- **R02** (5 filas): INI-001 EcoEmpaque 2 · INI-002 Sabores Locales 2 · INI-003 Turno Ágil 2 · INI-004 ReUso Taller 2 · INI-005 Cocina Cercana 2. Cada una tiene 1 realizada (sep) + 1 programada (1–5 oct). INI-006 queda con 1 porque ASE-021 cae justo en el corte.
- **R03** (5 filas): ASE-016 120 h · ASE-017 96 h · ASE-018 72 h · ASE-019 48 h · ASE-020 24 h. ASE-021 (igual al corte) no entra.
- **R04:** población 15 · n válida 14 · excluidas [ASE-015] · total 615 min · media 43,93 min

> Nota sobre el sector: INI-001 aparece hoy como `economia_circular` en la ficha, pero su asesoría ASE-001 se registró con sector `alimentos`. R01 usa el sector del snapshot y R02 usa solo el nombre actual.

Contraste independiente: `python verificacion_independiente.py` (desde `semana06/`) recalcula estas cifras con Python puro a partir de los mismos EJSON.

| Reporte y escenario | Esperado con cálculo | Obtenido con ruta de salida | Coincide o diferencia | Causa y prueba posterior |
|---|---|---|---|---|
| R01 control | 4 filas: 09/alim 1, 10/alim 1, 10/eco 1, 10/tec 1 | `salidas/resultados_control.ejson.json` → 09/alim 1, 10/alim 1, 10/eco 1, 10/tec 1 | Coincide (valores y orden) | Sin diferencia |
| R02 control | A 2, B 2, X "Sin coincidencia" 1 | `salidas/resultados_control.ejson.json` → CTL-I-A 2, CTL-I-B 2, CTL-I-X "Sin coincidencia" (coincide: false) 1 | Coincide (valores y orden) | Sin diferencia |
| R03 control | CTL-05, 0,000278 h | `salidas/resultados_control.ejson.json` → CTL-05, CTL-I-B, 2026-10-06T12:59:59Z, 0,000278 h | Coincide | Sin diferencia |
| R04 control | pob 4, n 2, excl [03, 04], 90 / 45 | `salidas/resultados_control.ejson.json` → pob 4, n 2, excl [CTL-03, CTL-04], 90 / 45 | Coincide | Sin diferencia |
| R01 ref | 09/alim 6, 09/eco 4, 09/tec 5 | `salidas/resultados_ref.ejson.json` → 09/alim 6, 09/eco 4, 09/tec 5 | Coincide (valores y orden) | Sin diferencia |
| R02 ref | INI-001..005, 2 c/u | `salidas/resultados_ref.ejson.json` → INI-001 EcoEmpaque, INI-002 Sabores Locales, INI-003 Turno Ágil, INI-004 ReUso Taller, INI-005 Cocina Cercana; 2 c/u, coincide: true | Coincide (valores y orden) | Sin diferencia |
| R03 ref | ASE-016..020: 120/96/72/48/24 h | `salidas/resultados_ref.ejson.json` → ASE-016 120, ASE-017 96, ASE-018 72, ASE-019 48, ASE-020 24 h | Coincide (valores y orden) | Sin diferencia |
| R04 ref | pob 15, n 14, excl [ASE-015], 615 / 43,93 | `salidas/resultados_ref.ejson.json` → pob 15, n 14, excl [ASE-015], 615 / 43,928571… | Coincide | Sin diferencia |

> La columna "Esperado" es la predicción hecha antes de ejecutar. La columna "Obtenido" es la salida real en mongosh del 2026-12-02 (MongoDB 9.0.2), guardada con `S06.ejecutar(..., true)`.
>
> Demostración (A3) ejecutada: `02_demostracion.js` devolvió economia_circular 2 / tecnologia 1; 6 filas de tema al expandir; DEMO-I-A "Marca Verde" 2 y DEMO-I-X "Sin coincidencia" 1.

## Contrastes
- **Unidad antes y después de expandir temas:** en demo hay 3 asesorías realizadas; con `$unwind: "$temas"` salen 6 filas (2 + 1 + 3). Seis responde "asignaciones de tema", no "asesorías". En control, las 4 realizadas generan 7 filas de tema (2 + 1 + 3 + 1). Por eso R01 no expande temas.
- **Pérdida de grupos si se descartan referencias ausentes:** en R02 control, sin `preserveNullAndEmptyArrays` desaparece CTL-I-X y el total mostrado baja de 5 a 4 asesorías. Igual pasa en demo con DEMO-I-X (de 3 a 2). Una referencia ausente no equivale a cero asesorías.
- **Igualdad con el corte y zona horaria usada:** CTL-06 y ASE-021 (= corte) no entran en R02 ni en R03. CTL-05 (1 s antes) sí vence. Zona `America/Bogota`: CTL-01 es septiembre en hora local aunque en UTC sea octubre.
- **Promedio sin observaciones válidas:** si la cohorte está vacía, `$group` no produce fila y se informa "sin datos". Si hay cohorte sin cierres válidos, `n_valida = 0` y `media_min = null`; nunca se imputa 0.
- **Documentos que llegan al cruce antes y después de agrupar:** en control, 5 asesorías elegibles → 3 grupos → 3 `$lookup`. En ref, 20 asesorías elegibles → 15 grupos → `$limit 5` → 5 `$lookup`. Menos entradas al cruce reducen trabajo, pero no es una medición de latencia: eso depende del volumen, la selectividad y los índices, y se mide en S07 con `explain`.

## Revisión externa y mejora
Revisor: __  Instrucción comprobada: __  Diferencia: __

**Defecto / causa / corrección / resultado posterior / autor** (variante diagnosticada en R04):
- **Defecto:** si se calcula la media sin filtrar cierres, CTL-04 aporta −15 min y la media de control baja a 25 min (30, 60, −15). Además CTL-03 da null.
- **Causa:** se restaban fechas sin comprobar tipo, orden ni corte.
- **Corrección:** `$set valida` con `$type = "date"`, `fecha_fin ≥ fecha_realizacion` y `fecha_fin ≤ corte`; los minutos solo se calculan si `valida`.
- **Resultado posterior:** n 2, total 90, media 45, excluidas [CTL-03, CTL-04].
- **Autor:** Juan Londoño

**Aporte individual y fuentes o ayudas consultadas:** material de estudio S06; documentación de MongoDB (`$group`, `$lookup`, `$unwind`, `$dateToString`, `$avg`); apoyo de asistente de IA (Claude) para redactar y verificar los pipelines. Ejecución, verificación y sustentación propias.

**Consulta candidata para S07, filtro y orden que debe conservar:** R03 / agenda de pendientes: filtro `{dataset, estado: "programada", fecha_programada: rango}` y orden `{fecha_programada: 1, _id: 1}`. Candidato: índice compuesto `{dataset: 1, estado: 1, fecha_programada: 1, _id: 1}`, sin prometer mejora antes de medir.

**Decisión que apoya cada reporte y limitación:**
- **R01:** distribución del acompañamiento por mes y sector histórico. No mide resultados.
- **R02:** priorizar seguimiento a iniciativas con más carga en la agenda. No mide éxito.
- **R03:** reagendar o cerrar citas vencidas. Es una foto al corte, sin historial.
- **R04:** estimar el tiempo de atención. Los cierres son ficticios y la muestra es parcial (n 14 de 15).

**Mejora priorizada:** registrar `fecha_fin` obligatoria al cerrar una asesoría (validador `$jsonSchema`). Responsable: Juan Londoño · Fecha: S08 (por confirmar) · Prueba: R04 con `n_valida = poblacion`.