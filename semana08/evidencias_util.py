"""Adaptación S08: guardar evidencias reproducibles sin secretos.

Los archivos van a evidencias/ con fecha y hora en el nombre para no
sobrescribir corridas anteriores. Nunca se escribe la URI ni excepciones
completas con datos de conexión.
"""
from datetime import datetime, timezone
from pathlib import Path

from bson import json_util

CARPETA = Path(__file__).resolve().parent / "evidencias"


def guardar(nombre, datos):
    CARPETA.mkdir(exist_ok=True)
    marca = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    ruta = CARPETA / f"{nombre}_{marca}.json"
    ruta.write_text(json_util.dumps(datos, indent=2, ensure_ascii=False,
                                    json_options=json_util.RELAXED_JSON_OPTIONS),
                    encoding="utf-8")
    print(f"Evidencia guardada: evidencias/{ruta.name}")
    return ruta


def foto(base, cupo_id):
    """Estado de un cupo y sus documentos relacionados (antes/después)."""
    return {
        "cupo": base.cupos.find_one({"_id": cupo_id}),
        "asesorias": list(base.asesorias.find(
            {"cupo_id": cupo_id},
            {"_id": 1, "id_operacion": 1, "iniciativa_id": 1, "estado": 1}).sort("_id", 1)),
        "operaciones": list(base.operaciones.find(
            {"solicitud.cupo_id": cupo_id},
            {"_id": 1, "solicitud": 1, "resultado": 1}).sort("_id", 1)),
    }
