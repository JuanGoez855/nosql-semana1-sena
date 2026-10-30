load('scripts/00_contrato.js');
(() => {
  const c=S04.coll('staging');
  print('Documentos incompatibles con el contrato destino:');
  printjson(c.find({dataset:S04.ds,$nor:[{$jsonSchema:S04.recurso}]}).sort({_id:1}).toArray());
  print('Códigos duplicados antes de normalizar:');
  printjson(c.aggregate([{$match:{dataset:S04.ds,codigo_inventario:{$type:'string'}}},
    {$group:{_id:'$codigo_inventario',ids:{$push:'$_id'},n:{$sum:1}}},{$match:{n:{$gt:1}}}]).toArray());
  print('La agregación es una utilidad de inspección; no es el tema evaluado esta semana.');
})();
