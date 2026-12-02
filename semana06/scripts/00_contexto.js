// Ejecutar desde Aprendiz. Este archivo no escribe en MongoDB.
globalThis.S06 = (() => {
  if (!/^emprendimiento_sena_s06(?:_g[0-9]{2})?$/.test(db.getName())) {
    throw new Error("Seleccione la base de práctica S06 autorizada");
  }
  const inicio = ISODate("2026-09-01T05:00:00Z");
  const corte = ISODate("2026-10-06T13:00:00Z");
  const zona = "America/Bogota";
  const fs = require("fs");
  function check(cond, msg) { if (!cond) throw new Error(msg); }
  function contexto(escenario) {
    check(["ref", "control", "demo"].includes(escenario), "Escenario desconocido");
    const pref = "s06_" + escenario + "_";
    return {
      inicio, corte, zona, escenario, dataset:"S06_UE_" + escenario.toUpperCase(),
      asesorias:pref+"asesorias", iniciativas:pref+"iniciativas"
    };
  }
  function leer(nombre) {
    return EJSON.parse(fs.readFileSync("datos/"+nombre+".ejson.json","utf8"),{relaxed:false});
  }
  function ejecutar(fabrica, escenario, guardar=false) {
    const ctx = contexto(escenario);
    check(db.getCollection(ctx.asesorias).countDocuments({dataset:ctx.dataset})>0,"Prepare la semilla del escenario");
    const p = fabrica(ctx);
    const resultados = {};
    for (const id of ["R01","R02","R03","R04"]) {
      check(Array.isArray(p[id]) && p[id].length>0,"Complete el pipeline "+id);
      for(const etapa of p[id]) {
        check(etapa && Object.keys(etapa).length===1,"Use una operación por etapa");
        check(!("$out" in etapa || "$merge" in etapa),"El laboratorio es de lectura");
      }
    }
    for (const id of ["R01","R02","R03","R04"]) {
      resultados[id]=db.getCollection(ctx.asesorias).aggregate(p[id]).toArray();
    }
    printjson({escenario, dataset:ctx.dataset, inicio:ctx.inicio, corte:ctx.corte, resultados});
    if(guardar) {
      fs.mkdirSync("salidas",{recursive:true});
      const ruta="salidas/resultados_"+escenario+".ejson.json";
      fs.writeFileSync(ruta,EJSON.stringify({contexto:ctx,resultados},null,2,{relaxed:false}),{flag:"wx"});
      print("Salida guardada: "+ruta);
    }
    return resultados;
  }
  return {contexto,leer,ejecutar,check};
})();
