# Bases de Datos NoSQL — Unidad de Emprendimiento SENA

**Aprendiz:** Juan David Londoño Goez  
**Programa:** Tecnología en Análisis y Desarrollo de Software (ADSO) — SENA CTMA  
**Ficha:** 3223875  
**Instructor:** Wilson Castro Gil  
**Base de Datos:** `emprendimiento_sena_lab` (más las bases de práctica `emprendimiento_sena_s06`, `emprendimiento_sena_s07` y `ue_s08_equipo01`)

---

## 📌 Descripción del Proyecto
Este repositorio contiene la evolución técnica del proyecto de **Bases de Datos NoSQL**, semana a semana:

- **Semana 1:** diagnóstico inicial.
- **Semana 2:** modelado documental v1.
- **Semana 3:** operaciones CRUD y consultas analíticas avanzadas.
- **Semana 4 (E04):** regulación con contratos y validación de esquemas JSON Schema, migración de esquemas v1 a v2 e intercambio de datos BSON/EJSON.
- **Semana 6 (E06):** reportes con pipelines de agregación.
- **Semana 7 (E07):** diseño y medición de índices con planes de ejecución.
- **Semana 8 (E08):** integración con Python (PyMongo), con transacciones, idempotencia y pruebas de concurrencia.

El sistema administra emprendedores, iniciativas de negocio, recursos de inventario y el historial de asesorías técnicas de la Unidad de Emprendimiento del SENA. Busca consistencia, gobernanza de datos, trazabilidad y reproducibilidad, con semillas en formato Extended JSON (EJSON).

---

## ✅ Entregas

| Semana | Evidencia | Carpeta | Documento de entrega | Commit |
|---|---|---|---|---|
| 1–4 | E01–E04 | raíz (`data/`, `docs/`, `scripts/`, `evidencias/`, `salidas/`) | `docs/plantilla_E04.md` | `d3b8aa6` |
| 6 | E06 — Reportes R01–R04 con agregación | `semana06/` | `semana06/entrega_E06.md` | `fefec62` |
| 7 | E07 — Índices, planes y paginación | `semana07/` | `semana07/E07.md` | `0593181` |
| 8 | E08 — Servicio PyMongo con transacciones | `semana08/` | `semana08/E08.md` y `semana08/NOTA_ARQUITECTURA.md` | `659a2c9` |

---

## 📂 Estructura del Repositorio

```text
diagnostico_nosql/
├── data/                               # Semilla de datos reproducible (E02/E04)
│   ├── emprendedores.ejson.json        # 10 registros de emprendedores
│   ├── iniciativas.ejson.json          # 15 registros de iniciativas con perfil embebido
│   ├── recursos_raw.ejson.json         # (Semana 4) Recursos de inventario sin limpiar
│   ├── recursos_limpios.ejson.json     # (Semana 4) Recursos de inventario limpios
│   └── asesorias.ejson.json            # 30 registros de asesorías (realizadas, programadas, canceladas)
├── docs/                               # Documentación técnica y de diseño
│   ├── consultas_reglas_A3.md          # (Semana 1) Reglas de negocio y consultas iniciales
│   ├── matriz_seleccion_A2.md          # (Semana 1) Comparativa SQL vs NoSQL
│   ├── modelo_v1.md                    # (Semana 2) Diagrama ER Mermaid y cardinalidades v1
│   ├── patrones_acceso.md              # (Semana 2) Matriz de consultas Q01-Q06 y escrituras W01-W04
│   ├── diccionario.md                  # (Semana 2) Contrato de datos BSON y tipos por colección
│   ├── decisiones.md                   # (Semana 2) Registro de decisiones de arquitectura (ADR)
│   ├── integridad.md                   # (Semana 2) Políticas de borrado lógico e integridad referencial
│   ├── limpieza.md                     # (Semana 4) Reglas de limpieza de recursos
│   └── plantilla_E04.md                # (Semana 4) Registro de la evidencia E04
├── evidencias/                         # Registro fotográfico y técnico (semanas 1-4)
│   ├── entorno.md                      # Registro técnico de instalación
│   ├── image.png                       # Evidencia inicial mongosh
│   ├── 01_carga_inicial.png            # Confirmación de ejecución de scripts/02_cargar_semilla.js
│   ├── 02_verificacion.png             # Confirmación de ejecución de scripts/03_verificar.js
│   ├── 03_error_referencia.png         # Captura de detección de referencia rota (EMP-999)
│   ├── 04_crud_tmp101.png              # Evidencia de práctica CRUD sobre documento temporal TMP-101
│   ├── 04_pruebas_validacion.png       # (Semana 4) Evidencia de matriz de 8 pruebas de validación aprobadas
│   ├── 05_consultas_parte1..4.png      # (Semana 3) Evidencia de ejecución de consultas C01-C10
│   ├── 05_migracion_v2.png             # (Semana 4) Evidencia de migración idempotente v1 -> v2
│   └── 06_verificacion_importacion.png # (Semana 4) Verificación de la importación BSON
├── salidas/                            # Archivos exportados en formato canónico EJSON
│   ├── iniciativas_antes.ejson.json    # (Semana 4) Iniciativas antes de migrar
│   └── recursos.canonical.json         # (Semana 4) Exportación canónica de recursos BSON
├── scripts/                            # Scripts de automatización en MongoDB Shell (mongosh)
│   ├── 00_contrato.js                  # (Semana 4) Definición de esquemas $jsonSchema y reglas de negocio
│   ├── 01_explorar.js                  # (Semana 1) Inserción y exploración inicial
│   ├── 01_preparar.js                  # (Semana 4) Preparación de colecciones
│   ├── 02_cargar_semilla.js            # (Semana 2) Carga idempotente con replaceOne/upsert
│   ├── 02_diagnosticar.js              # (Semana 4) Diagnóstico de calidad de recursos
│   ├── 03_verificar.js                 # (Semana 2) Chequeo de conteos e integridad de referencias
│   ├── 03_cargar_limpios.js            # (Semana 4) Carga de recursos limpios
│   ├── 03_consultas_aprendiz.js        # (Semana 3) Consultas C01-C10 (C04 corregida en S06: octubre en hora de Bogotá)
│   ├── 04_pruebas_aprendiz.js          # (Semana 4) Matriz de 8 pruebas (V01-V03 aceptadas, I01-I05 rechazadas)
│   ├── 05_migrar_copia.js              # (Semana 4) Migración de esquema v1 a v2 en colección duplicada
│   ├── 06_preparar_importacion.js      # (Semana 4) Preparación de la importación
│   └── 07_verificar_importacion.js     # (Semana 4) Verificación de fidelidad de tipos BSON en importación
├── semana06/                           # (Semana 6) Reportes con agregación (E06)
│   ├── datos/                          # Semilla del kit: P05 de referencia, control, demo y cierres ficticios
│   ├── scripts/
│   │   ├── 00_contexto.js              # Contexto S06: inicio, corte, zona y escenarios (kit)
│   │   ├── 01_preparar.js              # Carga ref/control/demo en emprendimiento_sena_s06 (kit)
│   │   ├── 02_demostracion.js          # Ejemplo guiado: conteo, $unwind y $lookup (kit)
│   │   ├── 03_mis_pipelines.js         # Solución: pipelines R01, R02, R03 y R04
│   │   └── 04_regresion_p05.js         # A1: regresión de la corrección de C04
│   ├── salidas/                        # resultados_control y resultados_ref (EJSON con metadatos)
│   ├── guia/                           # Guía y material de estudio (.docx)
│   ├── verificacion_independiente.py   # Cálculo de R01-R04 con Python puro (contraste)
│   ├── entrega_E06.md                  # Fichas, predicción, esperado/obtenido y bitácora
│   ├── README.md                       # Ejecución de la semana 6
│   └── README_kit.md                   # README original del kit
├── semana07/                           # (Semana 7) Índices y planes de ejecución (E07)
│   ├── scripts/
│   │   ├── 00_contexto.js              # Consultas A/B, medir(), espacio(), iguales()
│   │   ├── 01_carga.js                 # 12.000 asesorías ficticias en emprendimiento_sena_s07
│   │   ├── 02_linea_base.js            # Medición antes de índices y salidas de referencia
│   │   ├── 03_indices.js               # ix_fecha, ix_agenda, ix_temas; libre/forzado; equivalencia
│   │   ├── 04_paginacion.js            # Página 2 por rango vs skip, empate y página 20
│   │   ├── 05_regresion_R03.js         # Regresión de R03 (E06) contra su salida guardada
│   │   └── 06_resumen.js               # Imprime la matriz E07 en Markdown
│   ├── salidas/                        # Línea base, planes (explain), mediciones, paginación y regresiones
│   ├── guia/                           # Guía y material de estudio (.docx)
│   ├── verificacion_independiente.py   # Predicción de A, B y paginación con Python puro
│   ├── E07.md                          # Fichas, matriz antes/después, hallazgo y recomendación
│   └── README.md                       # Ejecución de la semana 7
├── semana08/                           # (Semana 8) Servicio PyMongo con transacciones (E08)
│   ├── ue_s08/                         # Kit: cli, conexion, dominio, repositorio, servicio, transacciones
│   ├── tests/                          # Kit: 10 pruebas unitarias y 10 de integración
│   ├── preparar.py                     # Kit: colecciones, validadores, índices y cupo C-001
│   ├── consultas_e07.py                # Kit: consultas A y B trasladadas a PyMongo
│   ├── regresion_e07.py                # Kit: salida de A y B en EJSON
│   ├── contraste_e07.py                # Adaptación: A y B comparadas documento a documento con E07
│   ├── demo_atomicidad.py              # Adaptación: escritura solo por _id vs filtro condicional (A3)
│   ├── secuencia_cli.py                # Adaptación: secuencia de la CLI con estado antes/después (A4)
│   ├── variante_defecto.py             # Adaptación: defecto, corrección y prueba posterior
│   ├── evidencias_util.py              # Adaptación: guarda evidencias sin secretos
│   ├── evidencias/                     # Salidas reales: unitarias, integración, contraste, atomicidad...
│   ├── guia/                           # Guía y material de estudio (.docx)
│   ├── requirements.txt                # pymongo==4.18.0, python-dotenv==1.2.1
│   ├── .env.example                    # Variables sin valores secretos (.env no se sube)
│   ├── E08.md                          # Matriz E08, diccionario, índices, defecto y cuestionario
│   ├── NOTA_ARQUITECTURA.md            # Replicación, sharding y decisión ante partición
│   ├── README.md                       # Ejecución de la semana 8 (incluye replica set local)
│   └── README_kit.md                   # README original del kit
├── P1.py                               # (Semana 1) Corrección y lectura de JSON
├── P2.py                               # (Semana 1) Filtrado y manejo de nulos en Python
├── P3.py                               # (Semana 1) Consulta JOIN en SQLite
├── .gitignore                          # Excluye .env, .venv, __pycache__ y archivos temporales
├── README.md                           # Documentación principal del repositorio
└── teoria.md                           # Cuestionario de diagnóstico teórico
```

---

# Guía de Ejecución y Pruebas

## 1. Clonar el repositorio y autenticarse en MongoDB

Conectarse a la base de datos utilizando MongoDB Shell (`mongosh`).

```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_lab" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_lab
```

> Desde la semana 8 la instancia local funciona como **replica set de un nodo (`rs0`)**, porque las transacciones lo requieren. Las bases anteriores se conservan y los comandos de mongosh siguen funcionando igual. La configuración está en `semana08/README.md`.

## 2. Cargar y verificar la semilla inicial

Ejecutar los siguientes scripts desde `mongosh` para cargar los datos iniciales y verificar su correcta inserción.

```javascript
load('scripts/02_cargar_semilla.js');
load('scripts/03_verificar.js');
```

## 3. Ejecutar las consultas diagnósticas (Semana 3 - C01 a C10)

Ejecutar el script que contiene las consultas diagnósticas correspondientes a la Semana 3.

```javascript
load('scripts/03_consultas_aprendiz.js');
```

## 4. Ejecutar la matriz de validación de contratos (Semana 4 - E04)

Cargar el contrato de validación y ejecutar las pruebas correspondientes.

```javascript
load('scripts/00_contrato.js');
load('scripts/04_pruebas_aprendiz.js');
```

## 5. Ejecutar la migración de esquemas v1 a v2 (Semana 4 - E04)

Ejecutar el script encargado de realizar la migración de los esquemas desde la versión 1 hasta la versión 2, utilizando una copia de los datos.

```javascript
load('scripts/05_migrar_copia.js');
```

## 6. Exportación e Importación Canónica BSON/EJSON

**Nota:** Este procedimiento debe ejecutarse desde la terminal del sistema operativo (PowerShell).

### 6.1. Exportar los datos a formato JSON canónico

```powershell
& "C:\Program Files\MongoDB\Tools\100\bin\mongoexport.exe" --host localhost --port 27017 --db emprendimiento_sena_lab --collection s04_recursos --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_lab --jsonFormat=canonical --out=salidas/recursos.canonical.json
```

### 6.2. Importar los datos preservando los tipos BSON

```powershell
& "C:\Program Files\MongoDB\Tools\100\bin\mongoimport.exe" --host localhost --port 27017 --db emprendimiento_sena_lab --collection s04_recursos_importados --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_lab --file=salidas/recursos.canonical.json --mode=insert --stopOnError
```

## 7. Configurar la colección de destino y verificar la importación

**Nota:** Los siguientes comandos deben ejecutarse dentro de `mongosh`.

### 7.1. Asignar el validador estricto y crear el índice único

```javascript
db.runCommand({
  collMod: "s04_recursos_importados",
  validator: { $jsonSchema: S04.recurso },
  validationLevel: "strict",
  validationAction: "error"
});

db.s04_recursos_importados.createIndex(
  { codigo_inventario: 1 },
  { unique: true, name: "uq_codigo_inventario" }
);
```

### 7.2. Verificar la integridad y fidelidad BSON

Ejecutar el siguiente script para comprobar que la importación se realizó correctamente y que se conservaron los tipos de datos BSON.

```javascript
load('scripts/07_verificar_importacion.js');
```

## 8. Reportes con agregación (Semana 6 - E06)

Cuatro reportes de solo lectura sobre las asesorías de P05:
- **R01:** realizadas por mes (hora de Bogotá) y sector histórico.
- **R02:** top 5 de iniciativas, conservando las referencias sin coincidencia.
- **R03:** pendientes vencidas al corte `2026-10-06T13:00:00Z`.
- **R04:** duración media con un denominador explícito.

Desde la carpeta `semana06/`, conectado a la base `emprendimiento_sena_s06`:

```javascript
load("scripts/01_preparar.js");      // una sola vez
load("scripts/00_contexto.js");
load("scripts/03_mis_pipelines.js");
S06.ejecutar(MisReportesS06, "control");
S06.ejecutar(MisReportesS06, "ref");
load("scripts/04_regresion_p05.js"); // regresión de la corrección de C04
```

Contraste independiente, desde PowerShell: `python verificacion_independiente.py`.

**Resultado:** los 8 contrastes (4 reportes × 2 escenarios) coinciden con la predicción manual. El detalle está en `semana06/README.md` y `semana06/entrega_E06.md`.

## 9. Índices y planes de ejecución (Semana 7 - E07)

Se miden dos consultas sobre 12.000 asesorías ficticias, antes y después de crear índices:
- **A:** agenda de citas programadas en 48 h, ordenada por fecha e ID.
- **B:** asesorías que incluyen el tema `flujo_de_caja`.

Desde la carpeta `semana07/`, conectado a `emprendimiento_sena_s07`:

```javascript
load("scripts/05_regresion_R03.js");  // regresión de R03 (E06)
load("scripts/01_carga.js");          // una sola vez
load("scripts/02_linea_base.js");     // medición ANTES de crear índices
load("scripts/03_indices.js");        // índices, medición libre/forzada y equivalencia
load("scripts/04_paginacion.js");     // paginación por rango vs skip
load("scripts/05_regresion_R03.js");  // regresión al cierre
load("scripts/06_resumen.js");        // matriz E07
```

**Resultado:**
- **Consulta A:** pasó de 12.000 a 194 documentos examinados con `ix_agenda`, sin etapa SORT.
- **Equivalencia:** se conservaron las salidas en las 5 comparaciones.
- **Paginación:** un token que solo guarda la fecha pierde BEN-05402 y BEN-05403.
- **Decisión:** conservar `ix_agenda`, retirar `ix_fecha` del diseño y volver a medir `ix_temas`.

El detalle está en `semana07/README.md` y `semana07/E07.md`.

## 10. Servicio PyMongo con reservas concurrentes (Semana 8 - E08)

Servicio en Python que reserva y cancela asesorías sin asignar el mismo cupo dos veces. Usa una actualización condicional, una transacción que agrupa el cupo, la asesoría y la operación, y claves idempotentes.

**Requisitos:** MongoDB como replica set y Python 3.11 o superior. Desde `semana08/`:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env        # completar MONGODB_URI=mongodb://localhost:27017/?replicaSet=rs0
```

Ejecución:

```powershell
python preparar.py
python -m unittest discover -s tests -p "test_*.py" -v
python contraste_e07.py
python demo_atomicidad.py
python secuencia_cli.py
python -m unittest tests.integracion -v
python variante_defecto.py
```

**Resultado:**
- **Pruebas:** 10/10 unitarias y 10/10 de integración contra el replica set.
- **Contraste con E07:** A (194) y B (124) son iguales a E07.
- **Atomicidad:** escribiendo solo por `_id`, dos éxitos por ronda; con filtro condicional, uno solo.
- **Defecto reproducido:** con la reserva sin transacción, el cupo quedó apuntando a una asesoría inexistente.
- **Corrección:** la invariante se conserva con el servicio transaccional.

El detalle está en `semana08/README.md`, `semana08/E08.md` y `semana08/NOTA_ARQUITECTURA.md`.

---

**Fin de la guía de ejecución y pruebas.**
