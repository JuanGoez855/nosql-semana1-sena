# Semana 08 — Servicio PyMongo: reservas, transacciones e idempotencia (E08)

Servicio en Python que reserva y cancela asesorías **sin asignar el mismo cupo dos veces**, aunque lleguen solicitudes simultáneas, se repita una operación o falle una escritura. Trabaja en una base nueva, `ue_s08_equipo01`. Las bases de E06 y E07 solo se leen.

El código de `ue_s08/`, `tests/`, `preparar.py`, `consultas_e07.py` y `regresion_e07.py` es el **kit de referencia del instructor** (ver `README_kit.md`). Mis adaptaciones están en la tabla del final y en `E08.md`.

## 1. Requisitos

- **Python 3.11 o superior.** Compruébalo con `py --version`.
- **MongoDB como replica set**, porque las transacciones no funcionan en un servidor standalone. Si el instructor entrega un replica set, usa su URI. Si no, convierte tu MongoDB local en un replica set de un nodo (sección 2).
- **Dependencias fijadas:** `pymongo==4.18.0` y `python-dotenv==1.2.1`.

## 2. Replica set local de un nodo (Windows, una sola vez)

Tus bases actuales (`emprendimiento_sena_lab`, `_s06`, `_s07`) se conservan. Solo cambia la forma en que arranca el servidor.

1. Abre **PowerShell como administrador** y edita la configuración del servicio. Si tu versión instalada no es 9.0, cambia la carpeta:
   ```powershell
   notepad "C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg"
   ```
2. Busca la línea `#replication:` y reemplázala por estas dos líneas, respetando los dos espacios:
   ```yaml
   replication:
     replSetName: rs0
   ```
   Guarda el archivo.
3. Reinicia el servicio:
   ```powershell
   Restart-Service MongoDB
   ```
4. Inicia el replica set desde mongosh:
   ```powershell
   mongosh "mongodb://localhost:27017/?directConnection=true"
   ```
   ```javascript
   rs.initiate({_id: "rs0", members: [{_id: 0, host: "localhost:27017"}]})
   db.hello().setName          // debe decir 'rs0'
   db.hello().isWritablePrimary // debe decir true (puede tardar unos segundos)
   exit
   ```

Si no tienes MongoDB como servicio y lo arrancas a mano con `mongod`, agrégale `--replSet rs0`.

Un replica set de un nodo sirve para practicar transacciones, pero **no demuestra disponibilidad**: si ese nodo cae, no hay otro miembro que lo reemplace. Además, la instancia local no tiene autenticación. Las dos son limitaciones declaradas en `E08.md`.

## 3. Ambiente Python

Ejecuta esto en PowerShell dentro de `semana08`:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

En `.env` deja estas líneas (el archivo no se sube a Git):

```
MONGODB_URI=mongodb://localhost:27017/?replicaSet=rs0
MONGODB_DB=ue_s08_equipo01
MONGODB_S07_URI=mongodb://localhost:27017/?replicaSet=rs0
MONGODB_S07_DB=emprendimiento_sena_s07
```

Si Windows no permite activar el entorno, usa `.venv\Scripts\python.exe` en lugar de `python`, sin cambiar las políticas del sistema.

Registra las versiones con `python --version` y `python -m pip show pymongo`.

## 4. Ejecución, en orden

Cada script imprime su resultado y guarda la evidencia en `evidencias/`.

```powershell
python preparar.py                                            # una vez: colecciones, validadores, índices, C-001
python -m unittest discover -s tests -p "test_*.py" -v 2>&1 | Tee-Object evidencias\unitarias.txt
python contraste_e07.py                                       # A1: consultas A y B frente a E07
python demo_atomicidad.py                                     # A3: solo _id vs filtro condicional
python secuencia_cli.py                                       # A4: reservar, repetir, cancelar, volver a reservar
python -m unittest tests.integracion -v 2>&1 | Tee-Object evidencias\integracion.txt   # A5: 10 pruebas reales
python variante_defecto.py                                    # defecto con causa, corrección y prueba posterior
```

La regresión de R03 se queda en su fuente original. Desde `..\semana07`, con mongosh:

```javascript
load("scripts/05_regresion_R03.js")
```

**Comandos sueltos de la CLI** (los ejecuta `secuencia_cli.py`). Códigos de salida: 0 resultado, 2 regla de negocio, 3 pendiente, 4 configuración o conexión.

```powershell
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001
python -m ue_s08.cli consultar --operacion RES-001
python -m ue_s08.cli cancelar --operacion CAN-001 --cupo C-001 --iniciativa INI-001 --asesoria <asesoria_id>
```

## 5. Reglas

- `preparar.py` no borra nada. Si las colecciones ya existen, se detiene.
- Cada prueba crea fixtures nuevos. **Nunca se limpia la base para repetir.**
- No se escribe en P05, E06 ni E07, y el servicio no usa `hint`.
- No se publican `.env`, `.venv`, URIs con credenciales ni excepciones completas.

## 6. Adaptaciones al kit

| Archivo | Qué agrega |
|---|---|
| `contraste_e07.py` | Compara A y B, documento por documento (tipos BSON y orden), con `semana07/salidas/linea_base.ejson.json` y la paginación de E07. Incluye la regresión del token que solo guarda la fecha. |
| `demo_atomicidad.py` | Contraste A3 con dos hilos y una barrera: escritura solo por `_id` frente a filtro condicional, 5 rondas cada una. |
| `secuencia_cli.py` | Secuencia A4 completa con la CLI real. Toma el `asesoria_id` de la salida y guarda el estado de C-001 antes y después. |
| `variante_defecto.py` | Defecto reproducible (reserva sin transacción), corrección (`Servicio` del kit) y prueba posterior. |
| `evidencias_util.py` | Guarda evidencias con fecha y hora y toma fotos del estado de un cupo. |
| `.env.example`, `.gitignore` | Ejemplo para el replica set local. Las evidencias sí se versionan. |
