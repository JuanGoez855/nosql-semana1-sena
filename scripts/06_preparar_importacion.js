load('scripts/00_contrato.js');
(() => {
  const nombre='s04_recursos_importados';
  S04.check(!db.getCollectionNames().includes(nombre),'Destino ya existe: no importar encima');
  db.createCollection(nombre,{validator:{$jsonSchema:S04.recurso},validationLevel:'strict',validationAction:'error'});
  db.getCollection(nombre).createIndex({codigo_inventario:1},{unique:true,name:'uq_codigo_inventario',collation:{locale:'simple'}});
  print('Destino vacío preparado con validador e índice.');
})();
