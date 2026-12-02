// A1 - Corrección y regresión de P05 (solo lectura).
// Hallazgo: C04 (scripts/03_consultas_aprendiz.js) filtra "octubre" con
// límites UTC (2026-10-01T00:00Z a 2026-11-01T00:00Z). En Bogotá (UTC-5)
// octubre local va de 2026-10-01T05:00Z a 2026-11-01T05:00Z.
// Efecto: una cita del 30 sep a las 22:00 en Bogotá entraría como octubre,
// y una del 31 oct a las 21:00 en Bogotá quedaría fuera.
//
// Ejecutar desde la carpeta semana06, conectado a la instancia del curso:
//   load("scripts/04_regresion_p05.js");
(() => {
  const lab = db.getSiblingDB("emprendimiento_sena_lab");
  const proy = {_id: 1, iniciativa_id: 1, fecha_programada: 1, modalidad: 1};
  const orden = {fecha_programada: 1, _id: 1};
  const base = {estado: "programada", modalidad: "virtual"};

  const antesRango = {$gte: ISODate("2026-10-01T00:00:00Z"), $lt: ISODate("2026-11-01T00:00:00Z")};
  const despuesRango = {$gte: ISODate("2026-10-01T05:00:00Z"), $lt: ISODate("2026-11-01T05:00:00Z")};

  // 1) Regresión sobre los datos reales de la base P05: la salida no debe cambiar,
  //    porque todas las citas están a las 13:00Z (08:00 Bogotá).
  const antes = lab.asesorias.find({...base, fecha_programada: antesRango}, proy).sort(orden).toArray();
  const despues = lab.asesorias.find({...base, fecha_programada: despuesRango}, proy).sort(orden).toArray();
  const iguales = EJSON.stringify(antes, {relaxed: false}) === EJSON.stringify(despues, {relaxed: false});
  print("=== C04 antes (UTC) vs después (Bogotá) sobre emprendimiento_sena_lab ===");
  printjson({antes: antes.map(x => x._id), despues: despues.map(x => x._id), mismaSalida: iguales});

  // 2) Casos de borde en memoria con $documents (MongoDB 5.1+). No se escribe nada.
  const bordes = [
    {_id: "BORDE-1", estado: "programada", modalidad: "virtual",
     fecha_programada: ISODate("2026-10-01T03:00:00Z")},  // 30 sep 22:00 Bogotá -> NO es octubre
    {_id: "BORDE-2", estado: "programada", modalidad: "virtual",
     fecha_programada: ISODate("2026-11-01T02:00:00Z")}   // 31 oct 21:00 Bogotá -> SÍ es octubre
  ];
  const probar = rango => db.getSiblingDB("admin").aggregate([
    {$documents: bordes},
    {$match: {...base, fecha_programada: rango}},
    {$sort: orden},
    {$project: {_id: 1}}
  ]).toArray().map(x => x._id);
  print("=== Casos de borde ===");
  printjson({
    antes_UTC: probar(antesRango),        // esperado: ["BORDE-1"]  (incorrecto)
    despues_Bogota: probar(despuesRango)  // esperado: ["BORDE-2"]  (correcto)
  });
})();
