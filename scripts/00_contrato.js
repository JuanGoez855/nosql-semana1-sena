// Contratos didácticos S04. Cargar con mongosh desde Aprendiz.
globalThis.S04 = (() => {
  if (db.getName() !== 'emprendimiento_sena_lab') throw new Error('Base incorrecta');
  const ds = 'S04_UE_V1';
  const str = max => ({bsonType:'string',minLength:1,maxLength:max});
  const comunes = {_id:str(30),dataset:{enum:[ds]},schema_version:{bsonType:'int',enum:[1]}};
  const sectores = ['economia_circular','alimentos','tecnologia'];
  const iniciativa = {bsonType:'object',additionalProperties:false,
    required:['_id','dataset','schema_version','responsable_id','nombre','sector','etapa','estado','perfil','intentos_contacto'],
    properties:{...comunes,responsable_id:str(30),nombre:str(120),sector:{enum:sectores},
      etapa:{enum:['idea','validacion','puesta_en_marcha']},estado:{enum:['activa','archivada']},
      perfil:{bsonType:'object',required:['propuesta_valor','atributos'],additionalProperties:false,
        properties:{propuesta_valor:str(400),atributos:{bsonType:'object',maxProperties:5,additionalProperties:str(80)}}},
      intentos_contacto:{bsonType:'int',minimum:0,maximum:1000},
      contacto_alterno:{bsonType:['string','null'],maxLength:80},
      diagnosticos:{bsonType:'array',maxItems:2,items:{bsonType:'object',required:['area','puntaje'],additionalProperties:false,
        properties:{area:{enum:['mercado','costos']},puntaje:{bsonType:'int',minimum:0,maximum:100}}}},
      temporal:{bsonType:'bool'}}};
  const recurso = {bsonType:'object',additionalProperties:false,
    required:['_id','dataset','schema_version','codigo_inventario','nombre','estado','cantidad','valor_cop','fecha_adquisicion','iniciativa_id'],
    properties:{...comunes,codigo_inventario:{bsonType:'string',pattern:'^INV-UE-[0-9]{3}$'},nombre:str(120),
      estado:{enum:['disponible','asignado','mantenimiento']},cantidad:{bsonType:'int',minimum:1,maximum:1},
      valor_cop:{bsonType:'decimal',minimum:0},fecha_adquisicion:{bsonType:'date'},
      iniciativa_id:{bsonType:['string','null'],minLength:1,maxLength:30},temporal:{bsonType:'bool'}},
    anyOf:[{properties:{estado:{enum:['disponible','mantenimiento']},iniciativa_id:{bsonType:'null'}}},
      {properties:{estado:{enum:['asignado']},iniciativa_id:{bsonType:'string'}}}]};
  const asesoria = {bsonType:'object',additionalProperties:false,
    required:['_id','dataset','schema_version','iniciativa_id','asesor_codigo','estado','modalidad','fecha_programada','fecha_realizacion','temas','iniciativa_snapshot'],
    properties:{...comunes,iniciativa_id:str(30),asesor_codigo:{enum:['ASESOR-01','ASESOR-02','ASESOR-03']},
      estado:{enum:['programada','realizada','cancelada']},modalidad:{enum:['virtual','presencial']},
      fecha_programada:{bsonType:'date'},fecha_realizacion:{bsonType:['date','null']},
      temas:{bsonType:'array',minItems:1,maxItems:5,items:str(80)},
      iniciativa_snapshot:{bsonType:['object','null'],required:['nombre','sector','capturado_en'],additionalProperties:false,
        properties:{nombre:str(120),sector:{enum:sectores},capturado_en:{bsonType:'date'}}},temporal:{bsonType:'bool'}},
    anyOf:[{properties:{estado:{enum:['realizada']},fecha_realizacion:{bsonType:'date'},iniciativa_snapshot:{bsonType:'object'}}},
      {properties:{estado:{enum:['programada','cancelada']},fecha_realizacion:{bsonType:'null'},iniciativa_snapshot:{bsonType:'null'}}}]};
  const valA = {$and:[{$jsonSchema:asesoria},{$expr:{$or:[{$ne:['$estado','realizada']},{$and:[
    {$gte:['$fecha_realizacion','$fecha_programada']},
    {$eq:['$iniciativa_snapshot.capturado_en','$fecha_realizacion']}
  ]}]}}]};
  const v2 = {...iniciativa,required:[...iniciativa.required,'canal_registro'],properties:{...iniciativa.properties,
    schema_version:{bsonType:'int',enum:[2]},canal_registro:{enum:['presencial','virtual','no_documentado']}}};
  function check(ok,msg){if(!ok)throw new Error(msg);}
  function coll(n){return db.getCollection('s04_'+n);}
  function read(n){return EJSON.parse(require('fs').readFileSync('data/'+n+'.ejson.json','utf8'),{relaxed:false});}
  // Lógica de aplicación: consultar otras colecciones y explicar el motivo.
  function validarReferencia(tipo,doc){
    if(tipo==='iniciativa' && coll('emprendedores').countDocuments({dataset:ds,_id:doc.responsable_id,estado:'activo'})!==1)
      throw new Error('APP_RESPONSABLE: debe existir y estar activo');
    if(tipo==='iniciativa' && doc.diagnosticos){
      const areas=doc.diagnosticos.map(x=>x.area);
      if(new Set(areas).size!==areas.length)throw new Error('APP_AREA_REPETIDA');
    }
    if(tipo==='asesoria' || (tipo==='recurso' && doc.estado==='asignado')){
      const f={dataset:ds,_id:doc.iniciativa_id};
      if(tipo==='recurso' || doc.estado==='programada')f.estado='activa';
      if(coll('iniciativas').countDocuments(f)!==1)throw new Error('APP_INICIATIVA: referencia inexistente o estado no permitido');
    }
  }
  return {ds,iniciativa,recurso,asesoria,valA,v2,check,coll,read,validarReferencia};
})();
