load('scripts/00_contrato.js');
(() => {
  const origen=S04.coll('recursos'),destino=S04.coll('recursos_importados');
  S04.check(origen.countDocuments({})===3 && destino.countDocuments({})===3,'Deben ser tres documentos en cada colección');
  S04.check(destino.countDocuments({$nor:[{$jsonSchema:S04.recurso}]})===0,'Importación no satisface contrato');
  function tipos(c){return c.aggregate([{$project:{_id:1,cantidad:{$type:'$cantidad'},valor_cop:{$type:'$valor_cop'},fecha_adquisicion:{$type:'$fecha_adquisicion'},schema_version:{$type:'$schema_version'}}},{$sort:{_id:1}}]).toArray();}
  const indice=destino.getIndexes().find(x=>x.name==='uq_codigo_inventario');
  S04.check(indice && indice.unique===true && indice.key.codigo_inventario===1,'Falta índice único de destino');
  const opciones=db.getCollectionInfos({name:'s04_recursos_importados'})[0].options;
  S04.check(opciones.validator && opciones.validator.$jsonSchema && opciones.validationLevel==='strict' && opciones.validationAction==='error','Falta validador strict/error de destino');
  printjson(tipos(destino));
  S04.check(tipos(destino).every(x=>x.cantidad==='int' && x.valor_cop==='decimal' && x.fecha_adquisicion==='date' && x.schema_version==='int'),'Se perdieron tipos');
  // Comparación semántica por campo; no depende del orden de propiedades JSON.
  function stable(x){if(Array.isArray(x))return x.map(stable);if(x && typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])]));return x;}
  function canonical(c){return JSON.stringify(stable(EJSON.serialize(c.find({}).sort({_id:1}).toArray(),{relaxed:false})));}
  S04.check(canonical(origen)===canonical(destino),'Valores o tipos distintos');
  print('Ida y vuelta correcta: valores y tipos BSON iguales; índice y validador creados explícitamente.');
})();
