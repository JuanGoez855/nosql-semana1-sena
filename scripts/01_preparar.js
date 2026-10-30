// Solo nuevas colecciones de S04. No borra ni reemplaza E03.
load('scripts/00_contrato.js');
(() => {
  const nombres=['emprendedores','iniciativas','asesorias','recursos','staging'];
  const existentes=db.getCollectionNames();
  S04.check(nombres.every(n=>!existentes.includes('s04_'+n)),
    'S04 ya existe total o parcialmente. Conserve evidencia y revise con el instructor; no se reinicia automáticamente.');
  db.createCollection('s04_emprendedores');
  db.createCollection('s04_iniciativas',{validator:{$jsonSchema:S04.iniciativa},validationLevel:'strict',validationAction:'error'});
  db.createCollection('s04_asesorias',{validator:S04.valA,validationLevel:'strict',validationAction:'error'});
  db.createCollection('s04_recursos',{validator:{$jsonSchema:S04.recurso},validationLevel:'strict',validationAction:'error'});
  db.createCollection('s04_staging');
  for(const n of ['emprendedores','iniciativas','asesorias']){
    S04.coll(n).insertMany(S04.read(n),{ordered:true});
    print(n+': '+S04.coll(n).countDocuments({dataset:S04.ds}));
  }
  S04.coll('staging').insertMany(S04.read('recursos_raw'),{ordered:true});
  print('BASE 10/15/30; staging 6; recursos 0. Todavía no hay índice único de código.');
})();
