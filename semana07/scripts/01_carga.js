// Semana 07 - Paso 2 del material: carga reproducible de 12.000 asesorías ficticias.
// Ejecutar UNA vez desde semana07:  load("scripts/01_carga.js");
// No borra bases: si la colección ya existe, se detiene.
load("scripts/00_contexto.js");
(() => {
  const {lab, nombre, ds, N} = S07;
  if (lab.getCollectionNames().includes(nombre)) {
    throw new Error("La carga ya existe. Revise el intento anterior.");
  }
  lab.createCollection(nombre);
  const c = lab.getCollection(nombre);
  const base = ISODate("2026-10-01T13:00:00Z").getTime();

  for (let desde = 0; desde < N; desde += 1000) {
    const lote = [];
    for (let i = desde; i < desde + 1000; i++) {
      lote.push({
        _id: "BEN-" + String(i).padStart(5, "0"),
        dataset: ds,
        iniciativa_id: "INI-" + String(1 + i % 15).padStart(3, "0"),
        fecha_programada: new Date(base + Math.floor(i / 4) * 900000),
        estado: i % 20 < 5 ? "programada"
             : i % 20 < 17 ? "realizada" : "cancelada",
        temas: i % 97 === 0
          ? ["modelo_negocio", "flujo_de_caja"]
          : ["modelo_negocio"]
      });
    }
    c.insertMany(lote, {ordered: true});
  }
  if (c.countDocuments({dataset: ds}) !== N) {
    throw new Error("Carga incompleta");
  }

  // Controles de la carga (se recalculan antes de medir).
  const controles = {
    ...S07.metadatos(),
    mongosh: version(),
    porEstado: c.aggregate([{$group: {_id: "$estado", n: {$sum: 1}}}, {$sort: {_id: 1}}]).toArray(),
    conFlujoDeCaja: c.countDocuments({dataset: ds, temas: "flujo_de_caja"}),
    indices: c.getIndexes().map(x => x.name)
  };
  printjson(controles);
  S07.carpeta("salidas");
  S07.fs.writeFileSync("salidas/carga.json", EJSON.stringify(controles, null, 2, {relaxed: true}));
  print("Carga lista. Debe existir solo el índice _id_.");
})();
