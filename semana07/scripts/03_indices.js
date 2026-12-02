// Semana 07 - Paso 4: crear candidatos, medir libre/forzado y comprobar equivalencia.
// Ejecutar desde semana07, después de 02_linea_base.js:  load("scripts/03_indices.js");
load("scripts/00_contexto.js");
(() => {
  const {c, qA, qB, medir, espacio, iguales, primeraDiferencia} = S07;
  const base = S07.leerLineaBase();   // falla si no hay línea base

  // createIndex con la misma especificación y nombre no duplica el índice.
  c.createIndex({fecha_programada: 1}, {name: "ix_fecha"});
  c.createIndex({dataset: 1, estado: 1, fecha_programada: 1, _id: 1}, {name: "ix_agenda"});
  c.createIndex({temas: 1}, {name: "ix_temas"});
  printjson(c.getIndexes().map(x => ({name: x.name, key: x.key})));

  print("=== A después ===");
  medir("A_despues_libre", qA);
  medir("A_simple_forzado", qA, "ix_fecha");
  medir("A_compuesto_forzado", qA, "ix_agenda");
  print("=== B después ===");
  medir("B_despues_libre", qB);
  medir("B_multikey_forzado", qB, "ix_temas");
  print("=== Espacio de índices después ===");
  espacio("despues");

  // Equivalencia: mismos documentos proyectados, tipos y orden que la línea base.
  const variantes = {
    agendaLibre:     () => qA().toArray(),
    agendaSimple:    () => qA().hint("ix_fecha").toArray(),
    agendaCompuesta: () => qA().hint("ix_agenda").toArray(),
    temasLibre:      () => qB().toArray(),
    temasMultikey:   () => qB().hint("ix_temas").toArray()
  };
  const resultado = {};
  for (const [k, f] of Object.entries(variantes)) {
    const esperado = k.startsWith("agenda") ? base.A : base.B;
    const obtenido = f();
    resultado[k] = iguales(esperado, obtenido);
    if (!resultado[k]) {
      print("Diferencia en " + k + ":");
      printjson(primeraDiferencia(esperado, obtenido));
    }
  }
  print("=== Equivalencia con la línea base ===");
  printjson(resultado);
  S07.anotar({tipo: "equivalencia", ...resultado});
})();
