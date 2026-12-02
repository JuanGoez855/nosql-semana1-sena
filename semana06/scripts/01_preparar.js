// Ejecutar una vez, con cuenta de preparación, en la base S06 autorizada.
load("scripts/00_contexto.js");
(() => {
  const ref = S06.contexto("ref");
  const inis = S06.leer("p05_iniciativas");
  const as = S06.leer("p05_asesorias");
  const cierres = S06.leer("cierres_ref");
  S06.check(inis.length===15 && as.length===30 && cierres.length===14,"Semilla de referencia incompleta");
  S06.check([...inis,...as].every(x=>x.dataset==="S05_UE_V1"),"Origen inesperado");
  const mapa = new Map(cierres.map(x=>[x._id,x.fecha_fin]));
  S06.check(mapa.size===14 && cierres.every(x=>x.fecha_fin instanceof Date && as.some(a=>a._id===x._id&&a.estado==="realizada")),"Cierres de referencia incoherentes");
  const lotes = [];
  function agregar(ctx, iniciativas, asesorias) {
    lotes.push([ctx.iniciativas,iniciativas.map(x=>({...x,dataset:ctx.dataset}))]);
    lotes.push([ctx.asesorias,asesorias.map(x=>({...x,dataset:ctx.dataset}))]);
  }
  agregar(ref,inis,as.map(x=>mapa.has(x._id)?{...x,fecha_fin:mapa.get(x._id)}:x));
  for(const esc of ["control","demo"]) {
    agregar(S06.contexto(esc),S06.leer(esc+"_iniciativas"),S06.leer(esc+"_asesorias"));
  }
  const existentes=db.getCollectionNames();
  S06.check(lotes.every(([n,d])=>!existentes.includes(n)&&d.length>0&&new Set(d.map(x=>x._id)).size===d.length),
    "Colección existente o insumo inválido; inspeccione, no elimine bases compartidas");
  for(const [nombre,datos] of lotes) {
    db.createCollection(nombre);
    db.getCollection(nombre).insertMany(datos,{ordered:true});
    S06.check(db.getCollection(nombre).countDocuments({})===datos.length,"Carga incompleta: "+nombre);
    print(nombre+": "+datos.length);
  }
  print("Copia de análisis S06 preparada; la base P05 no se modificó.");
})();
