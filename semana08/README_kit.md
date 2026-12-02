# Laboratorio S08 de Bases de Datos NoSQL

Caso ficticio: Unidad de Emprendimiento del SENA. Reserva y cancelación de
asesorías. E08 es una evidencia formativa, sin peso adicional. Lee primero la
guía y el material Word. Este código es una referencia de estudio, no sustituye
tu adaptación, tus resultados ni tu sustentación individual.

## Ambiente

- Python 3.11 o superior, editor y Git.
- Replica set MongoDB autenticado compatible con PyMongo 4.18.0 y transacciones.
  El instructor prepara topología, cuentas, red y nombres de los miembros.
- No funciona sobre un standalone. Un replica set de un solo nodo permite
  practicar transacciones, pero no ofrece tolerancia a perder ese nodo.
- Una base nueva exclusiva por equipo llamada ue_s08_ seguido de letras
  minúsculas, dígitos o guion bajo, por ejemplo ue_s08_equipo01.
- Cuenta de preparación con permisos para crear colecciones, validadores e
  índices. Después, usa la cuenta de aplicación acordada. Los tests necesitan
  añadir fixtures en esta base autorizada.
- URI separada de solo lectura para recuperar E07. Nunca usar datos personales.

No se crean servidores, usuarios ni credenciales desde el kit. Las conexiones
remotas requieren TLS y red restringida. El identificador de iniciativa es un
dato del ejercicio; no sustituye la autenticación y autorización de personas en
una aplicación real.

## Preparación desde esta carpeta

Linux y WSL:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Windows PowerShell:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Si la política de activación de Windows lo impide, utiliza directamente
`.venv\Scripts\python.exe` en lugar de `python`, sin cambiar políticas globales.

Completa .env localmente con la URI autenticada del instructor y el nombre
de la base nueva. No publiques ese archivo. No imprimas URI, contraseña ni
excepciones completas en registros de evidencia. Los caracteres reservados
de usuario y contraseña en una URI se codifican como corresponda.

```bash
python preparar.py
python -m unittest discover -s tests -p 'test_*.py' -v
```

La preparación no elimina datos; se detiene si encuentra sus colecciones.
Si hubo un fallo parcial, inspecciona con el instructor y decide cómo recuperar
o qué otra base autorizada usar. No ejecutes borrados para repetir ensayos.

## Demostración por CLI

```bash
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001
python -m ue_s08.cli consultar --operacion RES-001
```

La respuesta contiene `asesoria_id`. Sustituye ID_OBTENIDO por ese valor:

```bash
python -m ue_s08.cli cancelar --operacion CAN-001 --cupo C-001 --iniciativa INI-001 --asesoria ID_OBTENIDO
python -m ue_s08.cli cancelar --operacion CAN-001 --cupo C-001 --iniciativa INI-001 --asesoria ID_OBTENIDO
python -m ue_s08.cli reservar --operacion RES-002 --cupo C-001 --iniciativa INI-002
```

No cambies la clave para repetir la misma intención. Una acción nueva sí usa
otra clave. El resultado idempotente es un comprobante histórico; no es una
consulta de estado actual. Si `consultar` no encuentra una clave tras una
incertidumbre de red, esa ausencia aislada no demuestra el fracaso: concilia
o repite exactamente la misma intención y conserva el estado pendiente si no
puedes cerrar el resultado.

Códigos de salida CLI: 0 resultado o consulta obtenida; 2 regla de negocio;
3 resultado pendiente; 4 configuración o conexión. No se devuelve éxito
automático tras capturar cualquier excepción. Una cancelación no elimina
historial; comprueba la referencia de la asesoría para no liberar otra reserva.

## Pruebas de integración en el replica set

```bash
python -m unittest tests.integracion -v
```

Los diez tests agregan datos nuevos a la base S08. Incluyen cinco rondas de
dos solicitudes coordinadas por una barrera. Comparten cliente y usan sesiones
independientes. Comprueban idempotencia secuencial y concurrente, claves con
otra carga, rollback de reserva y cancelación, rechazo de fecha string,
duplicado, referencia ausente y actualización local condicional. El ganador
puede variar. Si surge resultado pendiente por el ambiente, registra el fallo
del ensayo y concilia la clave; no declares una garantía que no verificaste.

Los diez tests `test_*.py` de dominio y reintentos no acceden a MongoDB.
Usan dobles de sesión para distinguir repetición del cuerpo y del commit.
No son una simulación de las garantías del servidor. El fallo didáctico es un
parámetro interno de las pruebas; no existe una bandera CLI para activarlo.

## Continuidad E07

Completa las variables opcionales MONGODB_S07_URI y MONGODB_S07_DB con acceso
de lectura al snapshot congelado. Después:

```bash
python regresion_e07.py
```

La salida EJSON canónica conserva documentos proyectados y tipos BSON; guarda
el resultado y contrástalo con los archivos propios de E07. `consultas_e07.py`
conserva fecha e ID, intervalo, proyección y orden. B impone límite 500 y
rechaza el contraste si lo alcanza: amplía la paginación antes de comparar un
dataset diferente. R03 de E06 sigue en sus archivos, dataset y corte originales.
No se escribe sobre las bases anteriores ni se usan hints en el servicio.

## Tu entrega E08

Incluye README propio, dependencias, diccionario de campos, inventario de
índices y validadores, `.env.example`, scripts y matriz de pruebas con comandos,
datos de entrada, resultados, estados antes/después y explicación. Completa
una variante individual acordada y un defecto con causa, corrección y regresión.
Explica replicación, sharding y una decisión ante partición en una nota breve.
Declara apoyo de IA. No entregues .env, .venv, credenciales ni datos personales.

El modelo es deliberadamente acotado. No resuelve solapamientos de diferentes
cupos, identidad de personas, notificaciones externas o vencimiento de claves.
No elimines operaciones antiguas sin diseñar su ventana de idempotencia.

El material Word contiene bibliografía oficial y el cuestionario. Las claves y
los criterios reservados se entregan por separado al instructor.
