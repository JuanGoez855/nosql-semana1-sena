// Migración guiada, secuencial y reanudable; solo la copia s04_iniciativas_migracion.
load('scripts/00_contrato.js');
(() => {
  const fs=require('fs'),origen=S04.coll('iniciativas'),nombre='s04_iniciativas_migracion';
  const copia=db.getCollection(nombre),ds=S04.ds;
  const base=origen.find({dataset:ds,temporal:{$ne:true}}).sort({_id:1}).toArray();
  S04.check(base.length===15,'Base original distinta a 15');
  S04.check(origen.countDocuments({dataset:ds,$nor:[{$jsonSchema:S04.iniciativa}]})===0,'Origen incompatible con v1');
  if(!db.getCollectionNames().includes(nombre)){
    fs.mkdirSync('salidas',{recursive:true});
    fs.writeFileSync('salidas/iniciativas_antes.ejson.json',EJSON.stringify(base,null,2,{relaxed:false}),{flag:'wx'});
    db.createCollection(nombre,{validator:{$jsonSchema:S04.iniciativa},validationLevel:'strict',validationAction:'error'});
  }
  S04.check(copia.countDocuments({dataset:{$ne:ds}})===0,'Copia con documentos ajenos');
  const permitidos=base.map(x=>x._id);
  S04.check(copia.countDocuments({_id:{$nin:permitidos}})===0,'Copia con IDs adicionales');
  const transicion={$or:[{$jsonSchema:S04.iniciativa},{$jsonSchema:S04.v2}]};
  S04.check(copia.countDocuments({$nor:[transicion]})===0,'Copia contiene documentos fuera de v1/v2');
  let r=db.runCommand({collMod:nombre,validator:transicion,validationLevel:'strict',validationAction:'error'});
  S04.check(r.ok===1,'No se instaló transición');
  // Completa una copia parcial incluso si su validador anterior era v2.
  for(const x of base)if(!copia.findOne({_id:x._id}))copia.insertOne(x);
  const resultado=copia.updateMany({dataset:ds,schema_version:1},{$set:{schema_version:Int32(2),canal_registro:'no_documentado'}});
  printjson(resultado);
  S04.check(copia.countDocuments({dataset:ds,$nor:[{$jsonSchema:S04.v2}]})===0,'Quedan incompatibles v2');
  S04.check(copia.countDocuments({dataset:ds})===15,'Cambió cantidad');
  // Comprueba que solo cambiaron los dos campos previstos.
  const despues=copia.find({dataset:ds}).sort({_id:1}).toArray();
  for(let k=0;k<base.length;k++){
    const x={...despues[k]};delete x.canal_registro;x.schema_version=base[k].schema_version;
    S04.check(EJSON.stringify(x,null,0,{relaxed:false})===EJSON.stringify(base[k],null,0,{relaxed:false}), 'Cambio no previsto '+x._id);
  }
  r=db.runCommand({collMod:nombre,validator:{$jsonSchema:S04.v2},validationLevel:'strict',validationAction:'error'});
  S04.check(r.ok===1,'No se instaló v2 final');
  print('M04_001 completa: 15 en v2; origen v1 preservado. Segunda ejecución: cero modificaciones.');
})();
