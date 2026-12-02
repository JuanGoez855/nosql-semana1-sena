# Semana 07 — Índices y planes de ejecución (E07)

En esta semana se miden dos consultas de la agenda antes y después de crear índices, sin cambiar sus datos ni sus resultados:

- **A, agenda:** citas `programada` en una ventana de 48 h (15–17 oct 2026, 13:00Z), ordenadas por fecha e ID.
- **B, tema:** asesorías que incluyen `flujo_de_caja`, en todos los estados y fechas, ordenadas por ID.

Las mediciones se hacen sobre la base de práctica `emprendimiento_sena_s07`, que tiene 12.000 asesorías ficticias. Las bases de E06 (`emprendimiento_sena_s06`) y P05 (`emprendimiento_sena_lab`) no se modifican.

## Contenido

```text
semana07/
├── scripts/
│   ├── 00_contexto.js        # Consultas A/B, medir(), espacio(), iguales() — lo cargan los demás
│   ├── 01_carga.js           # Crea s07_carga_asesorias con 12.000 documentos (una sola vez)
│   ├── 02_linea_base.js      # Mide A y B ANTES de los índices y guarda sus salidas
│   ├── 03_indices.js         # Crea ix_fecha, ix_agenda, ix_temas; mide libre/forzado; equivalencia
│   ├── 04_paginacion.js      # Página 2 por rango vs skip, empate, defecto "solo fecha", página 20
│   ├── 05_regresion_R03.js   # Regresión de R03 (E06) contra la salida guardada en semana06
│   └── 06_resumen.js         # Imprime la matriz E07 en Markdown desde salidas/mediciones.jsonl
├── salidas/                  # Se crea al ejecutar: línea base, planes, mediciones, paginación, regresión
├── verificacion_independiente.py  # Predicción con Python puro (sin MongoDB)
├── E07.md                    # Entrega: fichas, hipótesis, matriz, hallazgo y recomendación
└── guia/                     # Guía y material de estudio (.docx)
```

## Ejecución

Abre PowerShell **dentro de `semana07/`**. Los scripts usan las rutas `scripts/`, `salidas/` y `../semana06/`.

```powershell
mongosh "mongodb://localhost:27017/emprendimiento_sena_s07"
```

En mongosh, en este orden:

```javascript
load("scripts/05_regresion_R03.js");   // A1: R03 de E06 antes de empezar
load("scripts/01_carga.js");           // una sola vez
load("scripts/02_linea_base.js");      // ANTES de crear índices
load("scripts/03_indices.js");         // crea índices, mide y compara
load("scripts/04_paginacion.js");      // A4
load("scripts/05_regresion_R03.js");   // regresión al cierre
load("scripts/06_resumen.js");         // copia la tabla al E07.md
```

Para la predicción (en PowerShell, fuera de mongosh):

```powershell
python verificacion_independiente.py
```

## Reglas del ensayo

- **No alteres los datos entre corridas.** No se borra la base para repetir. Si la carga ya existe, `01_carga.js` se detiene.
- **La línea base va primero.** `02_linea_base.js` se niega a medir si ya hay índices candidatos, y no sobrescribe `salidas/linea_base.ejson.json`.
- **Libre y forzado se registran por separado.** "Libre" es el plan que eligió el planificador. "Forzado" usa `hint`, solo para aislar el efecto de un índice.
- **No hay contraseñas** en comandos, salidas ni capturas. La instancia local no tiene autenticación.
- **Compass es opcional.** Lo que se entrega es el código reproducible en mongosh.
