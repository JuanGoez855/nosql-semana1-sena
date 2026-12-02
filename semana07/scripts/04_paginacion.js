// Semana 07 - Paso 6 / A4: paginación por rango con desempate vs skip.
// Ejecutar desde semana07, después de 03_indices.js:  load("scripts/04_paginacion.js");
load("scripts/00_contexto.js");
(() => {
  const {filtroA, qA, iguales, medir} = S07;
  const tam = 7;

  // Filtro de continuación con token (fecha, _id) dentro del filtro original.
  const despuesDe = ult => ({$and: [filtroA, {$or: [
    {fecha_programada: {$gt: ult.fecha_programada}},
    {fecha_programada: ult.fecha_programada, _id: {$gt: ult._id}}
  ]}]});
  // Variante DEFECTUOSA: el token solo conserva la fecha.
  const soloFecha = ult => ({$and: [filtroA, {fecha_programada: {$gt: ult.fecha_programada}}]});

  const pagina1 = qA().limit(tam).toArray();
  if (!pagina1.length) throw new Error("No hay página inicial");
  const ultimo = pagina1[pagina1.length - 1];

  const pagina2 = qA(despuesDe(ultimo)).limit(tam).toArray();
  const pagina2Skip = qA().skip(tam).limit(tam).toArray();
  const pagina2SoloFecha = qA(soloFecha(ultimo)).limit(tam).toArray();

  const ids = a => a.map(x => x._id);
  const empatadas = pagina2.filter(x => x.fecha_programada.getTime() === ultimo.fecha_programada.getTime());
  const perdidas = ids(pagina2).filter(id => !ids(pagina2SoloFecha).includes(id));

  const informe = {
    tam,
    pagina1: ids(pagina1),
    token: {fecha_programada: ultimo.fecha_programada, _id: ultimo._id},
    pagina2: ids(pagina2),
    ultimoDePagina1: ultimo._id,
    primeroDePagina2: pagina2[0]?._id,
    mismaFechaEnElLimite: pagina2.length > 0 &&
      pagina2[0].fecha_programada.getTime() === ultimo.fecha_programada.getTime(),
    citasEmpatadasEnPagina2: ids(empatadas),
    coincideConSkip: iguales(pagina2, pagina2Skip),
    sinDuplicados: new Set([...pagina1, ...pagina2].map(x => x._id)).size === pagina1.length + pagina2.length,
    defectoSoloFecha: {pagina2: ids(pagina2SoloFecha), citasPerdidas: perdidas}
  };
  print("=== Páginas 1 y 2 ===");
  printjson(informe);

  // Extensión: página profunda (20) con token obtenido recorriendo páginas por rango.
  const n = 20;
  let token = null, paginaRango = [];
  for (let p = 1; p <= n; p++) {
    paginaRango = qA(token ? despuesDe(token) : filtroA).limit(tam).toArray();
    if (p < n) token = paginaRango[paginaRango.length - 1];
  }
  const desplazamiento = (n - 1) * tam;
  const paginaSkip = qA().skip(desplazamiento).limit(tam).toArray();
  const profunda = {
    pagina: n,
    tokenUsado: {fecha_programada: token.fecha_programada, _id: token._id},
    desplazamiento,
    orden: S07.ordenA,
    porRango: ids(paginaRango),
    conSkip: ids(paginaSkip),
    coinciden: iguales(paginaRango, paginaSkip)
  };
  print("=== Página profunda ===");
  printjson(profunda);

  print("=== Trabajo de la página profunda (plan libre con índices creados) ===");
  medir("P" + n + "_rango", () => qA(despuesDe(token)).limit(tam));
  medir("P" + n + "_skip", () => qA().skip(desplazamiento).limit(tam));

  S07.carpeta("salidas");
  S07.fs.writeFileSync("salidas/paginacion.ejson.json",
    EJSON.stringify({paginas12: informe, profunda}, null, 2, {relaxed: false}));
  S07.anotar({tipo: "paginacion", coincideConSkip: informe.coincideConSkip,
              sinDuplicados: informe.sinDuplicados, citasPerdidasSoloFecha: perdidas,
              profundaCoincide: profunda.coinciden});
  print("Salida guardada: salidas/paginacion.ejson.json");
})();
