// Semana 07 - Imprime la matriz E07 en Markdown a partir de salidas/mediciones.jsonl.
// Ejecutar desde semana07:  load("scripts/06_resumen.js");
(() => {
  const fs = require("fs");
  const ruta = "salidas/mediciones.jsonl";
  if (!fs.existsSync(ruta)) throw new Error("No hay mediciones todavía");
  const filas = fs.readFileSync(ruta, "utf8").trim().split("\n").map(l => EJSON.parse(l));
  // Se toma la última medición de cada corrida.
  const ultima = {};
  for (const f of filas) ultima[(f.tipo || "") + ":" + (f.corrida || "")] = f;
  const eq = Object.values(ultima).filter(f => f.tipo === "equivalencia").pop() || {};
  const igualPara = {
    A_antes_libre: "referencia", B_antes_libre: "referencia",
    A_antes_natural: "referencia", B_antes_natural: "referencia",
    A_despues_libre: eq.agendaLibre, A_simple_forzado: eq.agendaSimple,
    A_compuesto_forzado: eq.agendaCompuesta, B_despues_libre: eq.temasLibre,
    B_multikey_forzado: eq.temasMultikey
  };
  const orden = ["A_antes_libre", "A_antes_natural", "A_despues_libre", "A_simple_forzado", "A_compuesto_forzado",
                 "B_antes_libre", "B_antes_natural", "B_despues_libre", "B_multikey_forzado", "P20_rango", "P20_skip"];
  print("| Corrida | Modo | Plan e índice | Devueltos | Docs | Claves | ms | ¿Igual salida y orden? |");
  print("|---|---|---|---|---|---|---|---|");
  for (const k of orden) {
    const m = ultima["medicion:" + k];
    if (!m) continue;
    const ig = igualPara[k] === undefined ? "n/a" : igualPara[k] === "referencia" ? "Línea base" : (igualPara[k] ? "Sí" : "NO");
    print(`| ${k} | ${m.modo}${m.hint ? " (" + EJSON.stringify(m.hint) + ")" : ""} | ${m.plan} | ${m.nReturned} | ${m.totalDocsExamined} | ${m.totalKeysExamined} | ${m.executionTimeMillis} | ${ig} |`);
  }
  for (const k of ["espacio:antes", "espacio:despues"]) {
    if (ultima[k]) { print("\n" + k + ":"); printjson({totalIndexSize: ultima[k].totalIndexSize, indexSizes: ultima[k].indexSizes}); }
  }
  const pag = Object.values(ultima).filter(f => f.tipo === "paginacion").pop();
  if (pag) { print("\npaginación:"); printjson(pag); }
})();
