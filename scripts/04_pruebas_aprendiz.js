// ============================================================================
// SCRIPT: 04_pruebas_aprendiz.js - Matriz de 8 Pruebas E04 (Corregido y Ajustado al Contrato)
// Aprendiz: Juan David Londoño Goez | Ficha: 3223875
// ============================================================================

var ds = 'S04_UE_V1';
var I = db.s04_iniciativas;
var R = db.s04_recursos;
var A = db.s04_asesorias;

print("=================================================");
print("=== EJECUTANDO MATRIZ DE 8 PRUEBAS DE VALIDACIÓN ===");
print("=================================================");

// --- PRUEBA V01: Inserción Válida de Iniciativa ---
try {
  var v01 = I.insertOne({
    _id: 'T04-INI-V01', dataset: ds, temporal: true, schema_version: NumberInt(1),
    responsable_id: 'EMP-001', nombre: 'Iniciativa Prueba Valida', 
    sector: 'tecnologia', // Sector debe estar en el enum ['economia_circular','alimentos','tecnologia']
    etapa: 'idea', estado: 'activa', 
    perfil: {
      propuesta_valor: 'Propuesta de valor valida para pruebas',
      atributos: { plataforma: 'web' }
    },
    intentos_contacto: NumberInt(0)
  });
  print("V01 [ÉXITO]: Insertada con ID -> " + v01.insertedId);
} catch (e) { print("V01 [FALLÓ]: " + e.message); }

// --- PRUEBA V02: Inserción Válida de Recurso (Índice Único) ---
try {
  var v02 = R.insertOne({
    _id: 'T04-REC-V02', dataset: ds, temporal: true, schema_version: NumberInt(1),
    codigo_inventario: 'INV-UE-901', nombre: 'Portátil de Pruebas',
    estado: 'disponible', cantidad: NumberInt(1),
    valor_cop: NumberDecimal('1500000.00'), fecha_adquisicion: ISODate('2026-10-01T00:00:00Z'),
    iniciativa_id: null
  });
  print("V02 [ÉXITO]: Insertado con ID -> " + v02.insertedId);
} catch (e) { print("V02 [FALLÓ]: " + e.message); }

// --- PRUEBA V03: Inserción Válida de Asesoría Realizada ---
try {
  var v03 = A.insertOne({
    _id: 'T04-ASE-V03', dataset: ds, temporal: true, schema_version: NumberInt(1),
    iniciativa_id: 'INI-001', asesor_codigo: 'ASESOR-01', estado: 'realizada', modalidad: 'virtual',
    fecha_programada: ISODate('2026-10-15T10:00:00Z'),
    fecha_realizacion: ISODate('2026-10-15T10:00:00Z'),
    temas: ['propuesta de valor'],
    iniciativa_snapshot: {
      nombre: 'EcoEmpaque',
      sector: 'economia_circular',
      capturado_en: ISODate('2026-10-15T10:00:00Z')
    }
  });
  print("V03 [ÉXITO]: Insertada con ID -> " + v03.insertedId);
} catch (e) { print("V03 [FALLÓ]: " + e.message); }

// --- PRUEBA I01 [INVÁLIDA]: Iniciativa sin Nombre (Violación $jsonSchema) ---
try {
  I.insertOne({
    _id: 'T04-INI-I01', dataset: ds, temporal: true, schema_version: NumberInt(1),
    responsable_id: 'EMP-001', sector: 'tecnologia', etapa: 'idea', estado: 'activa', 
    perfil: { propuesta_valor: 'Sin nombre', atributos: {} },
    intentos_contacto: NumberInt(0)
  });
  print("I01 [ERROR]: Se insertó un documento sin nombre obligatorio!");
} catch (e) { print("I01 [RECHAZADO CORRECTAMENTE]: " + e.codeName + " (" + e.code + ")"); }

// --- PRUEBA I02 [INVÁLIDA]: Recurso con Cantidad Tipo String "1" ---
try {
  R.insertOne({
    _id: 'T04-REC-I02', dataset: ds, temporal: true,
    codigo_inventario: 'INV-UE-902', nombre: 'Impresora 3D',
    estado: 'disponible', cantidad: "1", // Invalido: exige Int32
    valor_cop: NumberDecimal('2000000.00'), fecha_adquisicion: ISODate('2026-10-01T00:00:00Z'),
    iniciativa_id: null
  });
  print("I02 [ERROR]: Se aceptó cantidad como texto!");
} catch (e) { print("I02 [RECHAZADO CORRECTAMENTE]: " + e.codeName + " (" + e.code + ")"); }

// --- PRUEBA I03 [INVÁLIDA]: Iniciativa con Estado Inválido "aprobada" ---
try {
  I.insertOne({
    _id: 'T04-INI-I03', dataset: ds, temporal: true, schema_version: NumberInt(1),
    responsable_id: 'EMP-001', nombre: 'Iniciativa Estado Falso', sector: 'tecnologia',
    etapa: 'idea', estado: 'aprobada', 
    perfil: { propuesta_valor: 'Estado invalido', atributos: {} },
    intentos_contacto: NumberInt(0)
  });
  print("I03 [ERROR]: Se aceptó un estado fuera del enum!");
} catch (e) { print("I03 [RECHAZADO CORRECTAMENTE]: " + e.codeName + " (" + e.code + ")"); }

// --- PRUEBA I04 [INVÁLIDA]: Código de Inventario Duplicado (Violación Índice Único) ---
try {
  R.insertOne({
    _id: 'T04-REC-I04', dataset: ds, temporal: true,
    codigo_inventario: 'INV-UE-001', // Ya existente en la semilla
    nombre: 'Duplicado Placa', estado: 'disponible', cantidad: NumberInt(1),
    valor_cop: NumberDecimal('500000.00'), fecha_adquisicion: ISODate('2026-10-01T00:00:00Z'),
    iniciativa_id: null
  });
  print("I04 [ERROR]: Se insertó un código de inventario duplicado!");
} catch (e) { print("I04 [RECHAZADO CORRECTAMENTE por Índice Único]: " + e.codeName + " (" + e.code + ")"); }

// --- PRUEBA I05 [INVÁLIDA]: Fecha Realización Anterior a Fecha Programada ---
try {
  A.insertOne({
    _id: 'T04-ASE-I05', dataset: ds, temporal: true,
    iniciativa_id: 'INI-001', asesor_codigo: 'ASESOR-01', estado: 'realizada', modalidad: 'virtual',
    fecha_programada: ISODate('2026-10-20T10:00:00Z'),
    fecha_realizacion: ISODate('2026-10-01T10:00:00Z'), // Anterior a programada (Incoherente)
    temas: ['propuesta de valor'],
    iniciativa_snapshot: {
      nombre: 'EcoEmpaque',
      sector: 'economia_circular',
      capturado_en: ISODate('2026-10-01T10:00:00Z')
    }
  });
  print("I05 [ERROR]: Se aceptó fecha de realización incoherente!");
} catch (e) { print("I05 [RECHAZADO CORRECTAMENTE por $expr]: " + e.codeName + " (" + e.code + ")"); }

// --- Limpieza final de documentos temporales válidos usados en las pruebas ---
R.deleteMany({ dataset: ds, temporal: true });
I.deleteMany({ dataset: ds, temporal: true });
A.deleteMany({ dataset: ds, temporal: true });
print("Temporales de prueba limpios.");