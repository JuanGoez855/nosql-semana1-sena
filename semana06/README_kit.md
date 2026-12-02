# Laboratorio E06
## Antes de iniciar
Recupere el hallazgo y la corrección de P05 con un caso antes/después. Abra la terminal en Aprendiz. Se necesita MongoDB y mongosh; use la instancia y la cuenta autorizadas por el instructor. La base puede llamarse emprendimiento_sena_s06 o emprendimiento_sena_s06_g01 a g99. Cada grupo trabaja en una base aislada.

Ejemplo de conexión desde terminal; adapte host, usuario y base de autenticación a su entorno. La contraseña se solicita en forma interactiva:

    mongosh "mongodb://localhost:27017/emprendimiento_sena_s06" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_s06

La preparación requiere crear e insertar; haga que el instructor prepare la semilla si su cuenta solo permite lectura. Los reportes usan solo lectura. No incluyan contraseñas en comandos guardados, archivos de salida ni capturas.

## Pasos en mongosh
1. Ejecute una vez: load("scripts/01_preparar.js"). Debe ver ref 15 iniciativas y 30 asesorías; control 2 y 8; demo 1 y 3. Si alguna colección existe, inspeccione el intento y use otra base autorizada cuando proceda. No borre una base compartida.
2. Ejecute: load("scripts/02_demostracion.js"). Observe el conteo por asesoría, la expansión por tema y la referencia ausente. El material de estudio desarrolla este ejemplo.
3. Lea los archivos control_asesorias y control_iniciativas de datos. Resuelva los cuatro reportes a mano, anotando unidad, corte, criterio de inclusión y motivo de exclusión.
4. Edite scripts/03_mis_pipelines.js; sus cuatro arreglos están vacíos a propósito. Mantenga las claves R01–R04. Use las variables de contexto para que el mismo código funcione en control y ref. No escriba sobre las colecciones.
5. Cargue contexto y su implementación:

    load("scripts/00_contexto.js");
    load("scripts/03_mis_pipelines.js");
    S06.ejecutar(MisReportesS06, "control");
    S06.ejecutar(MisReportesS06, "ref");

6. Cuando los contrastes coincidan, repita la llamada con tercer argumento true para guardar EJSON. El archivo no se sobrescribe. Archive una salida previa con otro nombre antes de repetir el guardado.
7. Complete entrega_E06.md. Entregue código, predicción previa, salida real, diagnóstico y prueba de corrección; enlace el hallazgo de P05 que retomó. Otro aprendiz debe poder ejecutar desde su README sin conocer sus pasos privados.

## Contrato de los escenarios
ref conserva los ID, fechas de programación/realización y snapshots de P05. origen.json registra la procedencia y huellas de los dos archivos sin modificar. El cargador cambia el identificador dataset de la copia y añade fecha_fin según cierres_ref. Estos cierres son ficticios, no proceden de P05. No hay una medición histórica real.

control contiene ocho asesorías y dos iniciativas. Incluye una referencia no encontrada, un cierre ausente y uno anterior al inicio. No intente insertar esas anomalías en P05. demo es el ejemplo resuelto del material.

Para los tres escenarios, corte 2026-10-06T13:00:00Z (08:00 en Bogotá), inicio 2026-09-01T05:00:00Z (00:00 en Bogotá). Los estados del fixture se interpretan como la foto ficticia al corte. R03 es pendiente programada antes del corte; no reconstruye estados anteriores.

Los JSON EJSON preservan tipos. Una futura comparación con Pandas exige el mismo snapshot, zona, corte y denominador; no se requiere Python en E06.
