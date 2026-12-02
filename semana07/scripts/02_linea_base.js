// Semana 07 - Paso 3: línea base ANTES de crear índices.
// Ejecutar desde semana07:  load("scripts/02_linea_base.js");
load("scripts/00_contexto.js");
(() => {
  const {c, fs, qA, qB, medir, espacio} = S07;

  const indices = c.getIndexes().map(x => x.name);
  if (indices.length !== 1 || indices[0] !== "_id_") {
    throw new Error("Ya existen índices candidatos (" + indices.join(", ") +
      "). La línea base debe tomarse antes de crearlos; use otra base autorizada.");
  }
  if (c.countDocuments({dataset: S07.ds}) !== S07.N) throw new Error("La carga no tiene 12.000 documentos");

  // Salidas de datos de referencia (se conservan completas, no solo conteos).
  const antesA = qA().toArray();
  const antesB = qB().toArray();
  const ruta = "salidas/linea_base.ejson.json";
  S07.carpeta("salidas");
  if (fs.existsSync(ruta)) {
    print("Ya existe " + ruta + "; no se sobrescribe. Renómbrela si quiere repetir la línea base.");
  } else {
    fs.writeFileSync(ruta, EJSON.stringify(
      {meta: S07.metadatos(), A: antesA, B: antesB}, null, 2, {relaxed: false}), {flag: "wx"});
    print("Línea base guardada: " + ruta);
  }
  printjson({filasA: antesA.length, filasB: antesB.length});

  print("=== A antes, plan libre ===");
  medir("A_antes_libre", qA);
  print("=== B antes, plan libre ===");
  medir("B_antes_libre", qB);
  print("=== A antes, recorrido natural forzado ===");
  medir("A_antes_natural", qA, {$natural: 1});
  print("=== B antes, recorrido natural forzado ===");
  medir("B_antes_natural", qB, {$natural: 1});
  print("=== Espacio de índices antes ===");
  espacio("antes");
})();
