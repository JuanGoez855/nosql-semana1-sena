// Semana 06 - E06. Cuatro reportes de solo lectura sobre asesorías.
// Ejecutar desde la carpeta semana06:
//   load("scripts/00_contexto.js");
//   load("scripts/03_mis_pipelines.js");
//   S06.ejecutar(MisReportesS06, "control");
//   S06.ejecutar(MisReportesS06, "ref");
//
// Reglas comunes:
//   inicio = 2026-09-01T05:00:00Z (00:00 Bogotá), inclusive
//   corte  = 2026-10-06T13:00:00Z (08:00 Bogotá), exclusivo salvo en R04 (cierre <= corte)
//   Ninguna etapa escribe ($out / $merge no se usan).
globalThis.MisReportesS06 = ({inicio, corte, zona, dataset, iniciativas}) => {

  // Cohorte de R01 y R04: atenciones realizadas en [inicio, corte).
  const cohorteRealizadas = {
    $match: {
      dataset: dataset,
      estado: "realizada",
      fecha_realizacion: {$gte: inicio, $lt: corte}
    }
  };

  // Cierre válido para R04: es Date, no es anterior al inicio de la atención
  // y no es posterior al corte (ambos extremos inclusive).
  const cierreValido = {
    $and: [
      {$eq: [{$type: "$fecha_fin"}, "date"]},
      {$gte: ["$fecha_fin", "$fecha_realizacion"]},
      {$lte: ["$fecha_fin", corte]}
    ]
  };

  return {
    // R01 Asesorías realizadas por mes local (America/Bogota) y sector histórico.
    // Unidad de entrada: una asesoría (no se expanden temas).
    R01: [
      cohorteRealizadas,
      {$project: {
        _id: 0,
        mes: {$dateToString: {format: "%Y-%m", date: "$fecha_realizacion", timezone: zona}},
        sector: {$ifNull: ["$iniciativa_snapshot.sector", "sin_sector"]}
      }},
      {$group: {_id: {mes: "$mes", sector: "$sector"}, asesorias: {$sum: 1}}},
      {$project: {_id: 0, mes: "$_id.mes", sector: "$_id.sector", asesorias: 1}},
      {$sort: {mes: 1, sector: 1}}
    ],

    // R02 Top 5 de iniciativas por asesorías programadas o realizadas cuya
    // fecha_programada está en [inicio, corte). Se agrupa y limita ANTES del
    // cruce: el ranking no depende del nombre. Las referencias sin ficha se
    // conservan (preserveNullAndEmptyArrays) y se marcan con coincide:false.
    R02: [
      {$match: {
        dataset: dataset,
        estado: {$in: ["programada", "realizada"]},
        fecha_programada: {$gte: inicio, $lt: corte}
      }},
      {$group: {_id: "$iniciativa_id", asesorias: {$sum: 1}}},
      {$sort: {asesorias: -1, _id: 1}},
      {$limit: 5},
      {$lookup: {from: iniciativas, localField: "_id", foreignField: "_id", as: "ficha"}},
      {$unwind: {path: "$ficha", preserveNullAndEmptyArrays: true}},
      {$project: {
        _id: 0,
        iniciativa_id: "$_id",
        nombre: {$ifNull: ["$ficha.nombre", "Sin coincidencia"]},
        coincide: {$ne: [{$type: "$ficha"}, "missing"]},
        asesorias: 1
      }},
      {$sort: {asesorias: -1, iniciativa_id: 1}}
    ],

    // R03 Pendientes vencidas al corte: estado programada en la foto y
    // fecha_programada estrictamente menor que el corte (sin límite inferior).
    // Una cita exactamente en el corte aún no está vencida.
    R03: [
      {$match: {
        dataset: dataset,
        estado: "programada",
        fecha_programada: {$lt: corte}
      }},
      {$project: {
        _id: 0,
        asesoria_id: "$_id",
        iniciativa_id: 1,
        fecha_programada: 1,
        atraso_horas: {$divide: [{$subtract: [corte, "$fecha_programada"]}, 3600000]}
      }},
      {$sort: {fecha_programada: 1, asesoria_id: 1}}
    ],

    // R04 Duración media de realizadas (misma cohorte de R01).
    // Muestra la población, la n válida, las exclusiones, el total y la media
    // en minutos. Solo las observaciones válidas entran en suma y promedio.
    // Si la cohorte está vacía no sale ninguna fila: interpretar como "sin datos".
    // Si hay cohorte pero n_valida = 0, media_min sale null (sin datos).
    R04: [
      cohorteRealizadas,
      {$set: {valida: cierreValido}},
      {$set: {minutos: {$cond: [
        "$valida",
        {$divide: [{$subtract: ["$fecha_fin", "$fecha_realizacion"]}, 60000]},
        null
      ]}}},
      {$sort: {_id: 1}},
      {$group: {
        _id: null,
        poblacion: {$sum: 1},
        n_valida: {$sum: {$cond: ["$valida", 1, 0]}},
        total_min: {$sum: "$minutos"},
        media_min: {$avg: "$minutos"},
        excluidas: {$push: {$cond: ["$valida", null, "$_id"]}}
      }},
      {$project: {
        _id: 0,
        poblacion: 1,
        n_valida: 1,
        excluidas: {$filter: {input: "$excluidas", cond: {$ne: ["$$this", null]}}},
        total_min: 1,
        media_min: 1
      }}
    ]
  };
};
