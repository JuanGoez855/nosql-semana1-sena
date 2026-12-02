// Ejemplo trabajado, separado de los ocho documentos de evaluación.
load("scripts/00_contexto.js");
(() => {
  const ctx=S06.contexto("demo"), c=db.getCollection(ctx.asesorias);
  S06.check(c.countDocuments({dataset:ctx.dataset})===3,"Prepare el escenario demo");
  const filtro={$match:{dataset:ctx.dataset,estado:"realizada"}};
  const p=[
    filtro,
    {$project:{sector:"$iniciativa_snapshot.sector"}},
    {$group:{_id:"$sector",asesorias:{$sum:1}}},
    {$sort:{asesorias:-1,_id:1}}
  ];
  print("Conteo correcto, unidad asesoría");
  printjson(c.aggregate(p).toArray());
  print("Contraste: al expandir temas se cuentan elementos de arreglo");
  printjson(c.aggregate([filtro,{$unwind:"$temas"},{$count:"filas_tema"}]).toArray());
  print("Cruce: una fila por iniciativa, incluida la referencia ausente");
  printjson(c.aggregate([
    filtro,{$group:{_id:"$iniciativa_id",asesorias:{$sum:1}}},
    {$lookup:{from:ctx.iniciativas,localField:"_id",foreignField:"_id",as:"ficha"}},
    {$unwind:{path:"$ficha",preserveNullAndEmptyArrays:true}},
    {$project:{asesorias:1,nombre:{$ifNull:["$ficha.nombre","Sin coincidencia"]}}},
    {$sort:{asesorias:-1,_id:1}}
  ]).toArray());
})();
