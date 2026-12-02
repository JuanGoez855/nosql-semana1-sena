# Semana 06 — Reportes con agregación (E06)

Cuatro reportes de solo lectura sobre las asesorías de P05: R01 realizadas por mes y sector, R02 top 5 de iniciativas, R03 pendientes vencidas al corte y R04 duración media.

## Contenido

```text
semana06/
├── datos/                       # Semilla del kit (P05 de referencia, control, demo, cierres ficticios)
├── scripts/
│   ├── 00_contexto.js           # Contexto S06 (corte, zona, escenarios) — del kit
│   ├── 01_preparar.js           # Carga las copias ref/control/demo — del kit
│   ├── 02_demostracion.js       # Ejemplo guiado del material — del kit
│   ├── 03_mis_pipelines.js      # SOLUCIÓN: pipelines R01–R04
│   └── 04_regresion_p05.js      # A1: regresión de la corrección de C04 (P05)
├── salidas/                     # Se crea al guardar: resultados_control / resultados_ref (EJSON)
├── verificacion_independiente.py# Cálculo de R01–R04 con Python puro (contraste)
├── entrega_E06.md               # Fichas, predicción, contrastes y bitácora
├── README_kit.md                # README original del kit
└── guia/                        # Guía y material de estudio (.docx)
```

## Ejecución

Abre la terminal **dentro de `semana06/`** (los scripts usan rutas relativas `scripts/` y `datos/`).

```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_s06" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_s06
```

La contraseña se pide de forma interactiva. Si trabajas sin autenticación en local, basta con `mongosh "mongodb://localhost:27017/emprendimiento_sena_s06"`.

En mongosh:

```javascript
// 1. Preparar (una sola vez). Debe mostrar ref 15/30, control 2/8, demo 1/3
load("scripts/01_preparar.js");

// 2. Ejemplo guiado (A3)
load("scripts/02_demostracion.js");

// 3. Reportes: primero control, luego ref
load("scripts/00_contexto.js");
load("scripts/03_mis_pipelines.js");
S06.ejecutar(MisReportesS06, "control");
S06.ejecutar(MisReportesS06, "ref");

// 4. Si coinciden con entrega_E06.md, guardar las salidas EJSON
S06.ejecutar(MisReportesS06, "control", true);
S06.ejecutar(MisReportesS06, "ref", true);

// 5. Regresión de la corrección de P05 (lee emprendimiento_sena_lab)
load("scripts/04_regresion_p05.js");
```

Contraste independiente (opcional, sin MongoDB):

```bash
python verificacion_independiente.py
```

## Reglas

- Inicio `2026-09-01T05:00:00Z` (00:00 Bogotá), inclusive. Corte `2026-10-06T13:00:00Z` (08:00 Bogotá), exclusivo.
- R04 acepta cierres hasta el corte inclusive.
- Mes calculado en `America/Bogota`. Los estados son la foto ficticia al corte.
- Ninguna etapa escribe (`$out` y `$merge` están prohibidos por el contexto).
