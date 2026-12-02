// Semana 07 - Contexto común. No escribe en MongoDB (solo en la carpeta salidas/).
// Ejecutar desde la carpeta semana07:  load("scripts/00_contexto.js");
globalThis.S07 = (() => {
  const fs = require("fs");
  const lab = db.getSiblingDB("emprendimiento_sena_s07");
  const nombre = "s07_carga_asesorias";
  const c = lab.getCollection(nombre);
  const ds = "S07_UE_EMULADA";
  const N = 12000;

  // Consulta A: citas programadas en una ventana de 48 h, orden fecha + ID.
  const filtroA = {
    dataset: ds,
    estado: "programada",
    fecha_programada: {
      $gte: ISODate("2026-10-15T13:00:00Z"),
      $lt: ISODate("2026-10-17T13:00:00Z")
    }
  };
  const ordenA = {fecha_programada: 1, _id: 1};
  const proyA = {_id: 1, fecha_programada: 1, iniciativa_id: 1};

  // Consulta B: asesorías que incluyen flujo_de_caja (todos los estados y fechas).
  const filtroB = {dataset: ds, temas: "flujo_de_caja"};
  const ordenB = {_id: 1};
  const proyB = {_id: 1, iniciativa_id: 1, temas: 1};

  // Cada llamada crea un cursor nuevo.
  function qA(filtro = filtroA) { return c.find(filtro, proyA).sort(ordenA); }
  function qB() { return c.find(filtroB, proyB).sort(ordenB); }

  function carpeta(ruta) { fs.mkdirSync(ruta, {recursive: true}); }
  function anotar(registro) {
    carpeta("salidas");
    fs.appendFileSync("salidas/mediciones.jsonl",
      EJSON.stringify({momento: new Date(), ...registro}, {relaxed: true}) + "\n");
  }

  // Resumen del árbol del plan: etapas e índices usados.
  function etapas(nodo, out = []) {
    if (!nodo || typeof nodo !== "object") return out;
    if (nodo.stage) out.push(nodo.indexName ? nodo.stage + "(" + nodo.indexName + ")" : nodo.stage);
    if (nodo.inputStage) etapas(nodo.inputStage, out);
    if (Array.isArray(nodo.inputStages)) nodo.inputStages.forEach(n => etapas(n, out));
    return out;
  }

  // medir("A_antes_libre", qA)            -> plan libre
  // medir("A_compuesto_forzado", qA, "ix_agenda") -> plan forzado con hint
  function medir(etiqueta, consulta, indice) {
    let cursor = consulta();
    if (indice !== undefined) cursor = cursor.hint(indice);
    const informe = cursor.explain("executionStats");
    const s = informe.executionStats;
    if (!s) throw new Error("Inspeccione la estructura de explain");
    const wp = informe.queryPlanner.winningPlan;
    const arbol = wp.queryPlan || wp;          // motor SBE o clásico
    const resumen = {
      corrida: etiqueta,
      modo: indice === undefined ? "libre" : "forzado",
      hint: indice === undefined ? null : indice,
      plan: etapas(arbol).join(" <- "),
      nReturned: s.nReturned,
      totalDocsExamined: s.totalDocsExamined,
      totalKeysExamined: s.totalKeysExamined,
      executionTimeMillis: s.executionTimeMillis,
      docsPorResultado: s.nReturned > 0 ? +(s.totalDocsExamined / s.nReturned).toFixed(2) : null
    };
    printjson(resumen);
    carpeta("salidas/planes");
    fs.writeFileSync("salidas/planes/" + etiqueta + ".json",
      EJSON.stringify({resumen, queryPlanner: informe.queryPlanner, executionStats: s}, null, 2, {relaxed: true}));
    anotar({tipo: "medicion", ...resumen});
    return informe;
  }

  function espacio(etiqueta) {
    let r;
    try {
      const s = c.stats({scale: 1});
      r = {totalIndexSize: s.totalIndexSize, indexSizes: s.indexSizes};
    } catch (e) {
      r = {totalIndexSize: "no disponible", motivo: String(e.message || e)};
    }
    printjson(r);
    anotar({tipo: "espacio", corrida: etiqueta, ...r});
    return r;
  }

  function iguales(x, y) {
    return EJSON.stringify(x, null, 0, {relaxed: false}) ===
           EJSON.stringify(y, null, 0, {relaxed: false});
  }

  // Primera fila distinta, para diagnosticar una comparación falsa.
  function primeraDiferencia(x, y) {
    const n = Math.max(x.length, y.length);
    for (let i = 0; i < n; i++) {
      if (!iguales([x[i]], [y[i]])) return {fila: i, esperado: x[i], obtenido: y[i]};
    }
    return null;
  }

  function leerLineaBase() {
    const ruta = "salidas/linea_base.ejson.json";
    if (!fs.existsSync(ruta)) throw new Error("Falta la línea base: ejecute scripts/02_linea_base.js");
    return EJSON.parse(fs.readFileSync(ruta, "utf8"), {relaxed: false});
  }

  function metadatos() {
    return {
      servidor: lab.version(),
      base: lab.getName(),
      coleccion: nombre,
      dataset: ds,
      documentos: c.countDocuments({dataset: ds}),
      ventanaA: filtroA.fecha_programada,
      ordenA, ordenB
    };
  }

  return {fs, lab, nombre, c, ds, N, filtroA, ordenA, proyA, filtroB, ordenB, proyB,
          qA, qB, medir, espacio, iguales, primeraDiferencia, leerLineaBase, metadatos, anotar, carpeta};
})();
print("Contexto S07 listo: " + S07.lab.getName() + "." + S07.nombre);
