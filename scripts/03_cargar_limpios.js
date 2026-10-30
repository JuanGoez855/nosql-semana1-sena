// Después de justificar las seis decisiones en docs/limpieza.md.
// recursos_limpios.ejson.json debe producirlo el aprendiz; no existe inicialmente.
load('scripts/00_contrato.js');
(() => {
  const c=S04.coll('recursos');
  S04.check(c.countDocuments({})===0,'Destino no vacío: inspeccione el intento previo.');
  const docs=S04.read('recursos_limpios');
  S04.check(docs.length===3,'Se esperan tres recursos aprobados');
  S04.check(docs.every(x=>x.dataset===S04.ds),'Dataset incorrecto');
  const codigos=docs.map(x=>x.codigo_inventario);
  S04.check(new Set(codigos).size===codigos.length,'Códigos duplicados en archivo');
  S04.check(docs.every(x=>typeof x.codigo_inventario==='string' && /^INV-UE-[0-9]{3}$/.test(x.codigo_inventario)), 'Código sin normalizar');
  c.createIndex({codigo_inventario:1},{unique:true,name:'uq_codigo_inventario',collation:{locale:'simple'}});
  // Puede haber inserción parcial si algún documento restante incumple el validador.
  c.insertMany(docs,{ordered:true});
  S04.check(c.countDocuments({dataset:S04.ds})===3,'Cantidad inesperada');
  printjson(c.getIndexes());
  print('Recursos limpios 3. Staging conserva los seis originales.');
})();
