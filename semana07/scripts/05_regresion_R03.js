// Semana 07 - A1 y sección 7: regresión de R03 (E06). Solo lectura.
// Ejecuta el pipeline ORIGINAL de semana06 sobre emprendimiento_sena_s06 y lo
// compara con la salida validada y guardada en E06. No usa la carga de 12.000.
// Ejecutar desde semana07:  load("scripts/05_regresion_R03.js");
(() => {
  const fs = require("fs");
  load("../semana06/scripts/03_mis_pipelines.js");   // define MisReportesS06 (sin escribir)
  const s06 = db.getSiblingDB("emprendimiento_sena_s06");
  const inicio = ISODate("2026-09-01T05:00:00Z");
  const corte = ISODate("2026-10-06T13:00:00Z");   // una cita igual al corte NO está vencida
  const resumen = {};

  for (const esc of ["control", "ref"]) {
    const ctx = {inicio, corte, zona: "America/Bogota", escenario: esc,
                 dataset: "S06_UE_" + esc.toUpperCase(),
                 asesorias: "s06_" + esc + "_asesorias", iniciativas: "s06_" + esc + "_iniciativas"};
    const actual = s06.getCollection(ctx.asesorias).aggregate(MisReportesS06(ctx).R03).toArray();
    const ruta = "../semana06/salidas/resultados_" + esc + ".ejson.json";
    const guardado = EJSON.parse(fs.readFileSync(ruta, "utf8"), {relaxed: false}).resultados.R03;
    const igual = EJSON.stringify(actual, {relaxed: false}) === EJSON.stringify(guardado, {relaxed: false});
    print("=== R03 " + esc + " (corte " + corte.toISOString() + ") ===");
    printjson(actual.map(x => ({asesoria_id: x.asesoria_id, iniciativa_id: x.iniciativa_id,
                                fecha_programada: x.fecha_programada, atraso_horas: x.atraso_horas})));
    resumen[esc] = {filas: actual.length, ids: actual.map(x => x.asesoria_id), igualAE06: igual, salidaE06: ruta};
  }
  print("=== Resultado de la regresión ===");
  printjson(resumen);
  fs.mkdirSync("salidas", {recursive: true});
  fs.writeFileSync("salidas/regresion_R03_" + new Date().toISOString().slice(0, 19).replace(/:/g, "-") + ".json",
    EJSON.stringify(resumen, null, 2, {relaxed: true}));
})();
