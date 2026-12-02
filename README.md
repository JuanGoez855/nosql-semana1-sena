# Bases de Datos NoSQL — Unidad de Emprendimiento SENA

**Aprendiz:** Juan David Londoño Goez  
**Programa:** Tecnología en Análisis y Desarrollo de Software (ADSO) — SENA CTMA  
**Ficha:** 3223875  
**Instructor:** Wilson Castro Gil  
**Base de Datos:** `emprendimiento_sena_lab`  

---

## 📌 Descripción del Proyecto
Este repositorio contiene la evolución técnica integral del proyecto de **Bases de Datos NoSQL**, abarcando desde el diagnóstico inicial (Semana 1), el modelado documental v1 (Semana 2), la implementación de operaciones CRUD y consultas analíticas avanzadas (Semana 3), la **regulación con contratos y validación de esquemas JSON Schema, migración de esquemas v1 a v2, e intercambio de datos BSON/EJSON** (Semana 4 - E04), hasta los **reportes con pipelines de agregación** (Semana 6 - E06).

El sistema administra emprendedores, iniciativas de negocio, recursos de inventario y el historial de asesorías técnicas de la Unidad de Emprendimiento del SENA, garantizando consistencia, gobernanza de datos, trazabilidad y reproducibilidad mediante semillas en formato Extended JSON (EJSON).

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
│   └── integridad.md                   # (Semana 2) Políticas de borrado lógico e integridad referencial
├── evidencias/                         # Registro fotográfico y técnico
│   ├── entorno.md                      # Registro técnico de instalación
│   ├── image.png                       # Evidencia inicial mongosh
│   ├── 01_carga_inicial.png            # Confirmación de ejecución de scripts/02_cargar_semilla.js
│   ├── 02_verificacion.png             # Confirmación de ejecución de scripts/03_verificar.js
│   ├── 03_error_referencia.png         # Captura de detección de referencia rota (EMP-999)
│   ├── 04_crud_tmp101.png              # Evidencia de práctica CRUD sobre documento temporal TMP-101
│   ├── 05_consultas_parte1..4.png      # Evidencia de ejecución de consultas C01-C10 (Semana 3)
│   ├── 06_verificacion_importacion.png # (Semana 4) Verificación de la importación BSON
│   ├── 04_pruebas_validacion.png       # (Semana 4) Evidencia de matriz de 8 pruebas de validación aprobadas
│   └── 05_migracion_v2.png             # (Semana 4) Evidencia de migración idempotente v1 -> v2
├── salidas/                            # Archivos exportados en formato canónico EJSON
│   ├── iniciativas_antes.ejson.json    # (Semana 4) Iniciativas antes de migrar
│   └── recursos.canonical.json         # Exportación canónica de recursos BSON
├── scripts/                            # Scripts de automatización en MongoDB Shell (mongosh)
│   ├── 00_contrato.js                  # (Semana 4) Definición de esquemas $jsonSchema y reglas de negocio
│   ├── 01_explorar.js                  # (Semana 1) Inserción y exploración inicial
│   ├── 01_preparar.js                  # (Semana 4) Preparación de colecciones
│   ├── 02_diagnosticar.js              # (Semana 4) Diagnóstico de calidad de recursos
│   ├── 02_cargar_semilla.js            # (Semana 2) Carga idempotente con replaceOne/upsert
│   ├── 03_verificar.js                 # (Semana 2) Chequeo de conteos e integridad de referencias
│   ├── 03_cargar_limpios.js            # (Semana 4) Carga de recursos limpios
│   ├── 03_consultas_aprendiz.js        # (Semana 3) Ejecución de las 10 consultas diagnósticas (C01-C10)
│   ├── 04_pruebas_aprendiz.js          # (Semana 4) Matriz de 8 pruebas (V01-V03 aceptadas, I01-I05 rechazadas)
│   ├── 05_migrar_copia.js              # (Semana 4) Migración de esquema v1 a v2 en colección duplicada
│   ├── 06_preparar_importacion.js      # (Semana 4) Preparación de la importación
│   └── 07_verificar_importacion.js     # (Semana 4) Verificación de fidelidad de tipos BSON en importación
├── semana06/                         # (Semana 6) Reportes con agregación R01-R04 (E06), ver semana06/README.md
├── P1.py                               # (Semana 1) Corrección y lectura de JSON
├── P2.py                               # (Semana 1) Filtrado y manejo de nulos en Python
├── P3.py                               # (Semana 1) Consulta JOIN en SQLite
├── .gitignore                          # Exclusión de archivos temporales
├── README.md                           # Documentación principal del repositorio
└── teoria.md                           # Cuestionario de diagnóstico teórico

# Guía de Ejecución y Pruebas

## 1. Clonar el repositorio y autenticarse en MongoDB

Conectarse a la base de datos utilizando MongoDB Shell (`mongosh`).

```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_lab" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_lab
```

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

Desde la carpeta `semana06/`, conectado a la base `emprendimiento_sena_s06`:

```javascript
load("scripts/01_preparar.js");      // una sola vez
load("scripts/00_contexto.js");
load("scripts/03_mis_pipelines.js");
S06.ejecutar(MisReportesS06, "control");
S06.ejecutar(MisReportesS06, "ref");
load("scripts/04_regresion_p05.js"); // regresión de la corrección de C04
```

Detalle, reglas y resultados esperados en `semana06/README.md` y `semana06/entrega_E06.md`.

---

**Fin de la guía de ejecución y pruebas.**