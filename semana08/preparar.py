"""Ejecutar una vez por base nueva y autorizada. No elimina colecciones."""
from datetime import datetime, timezone
from ue_s08.conexion import abrir


def esquema(requeridos, propiedades):
    return {"$jsonSchema": {"bsonType": "object", "required": requeridos,
                            "properties": propiedades}}


def preparar(b):
    nombres = ["iniciativas", "cupos", "asesorias", "operaciones", "atomic_demo"]
    if set(nombres) & set(b.list_collection_names()):
        raise ValueError("La preparación requiere colecciones nuevas. Revise o cambie de base.")
    texto = {"bsonType": "string"}
    fecha = {"bsonType": "date"}
    b.create_collection("iniciativas", validator=esquema(
        ["_id", "nombre"], {"_id": texto, "nombre": texto}))
    b.create_collection("cupos", validator=esquema(
        ["_id", "estado", "fecha_programada", "temas"],
        {"_id": texto, "estado": {"enum": ["disponible", "reservado"]},
         "fecha_programada": fecha, "temas": {"bsonType": "array", "maxItems": 10,
                                              "items": texto}}))
    b.create_collection("asesorias", validator=esquema(
        ["_id", "id_operacion", "cupo_id", "iniciativa_id", "estado", "fecha_programada"],
        {"_id": texto, "id_operacion": texto, "cupo_id": texto,
         "iniciativa_id": texto, "estado": {"enum": ["programada", "cancelada"]},
         "fecha_programada": fecha, "fecha_creacion": fecha, "fecha_cancelacion": fecha}))
    b.create_collection("operaciones", validator=esquema(
        ["_id", "solicitud", "resultado", "fecha"],
        {"_id": texto, "solicitud": {"bsonType": "object"},
         "resultado": {"bsonType": "object"}, "fecha": fecha}))
    b.create_collection("atomic_demo")
    b.asesorias.create_index("id_operacion", unique=True, name="uq_id_operacion")
    b.asesorias.create_index("cupo_id", unique=True, name="uq_cupo_activo",
                            partialFilterExpression={"estado": "programada"})
    b.asesorias.create_index(
        [("dataset", 1), ("estado", 1), ("fecha_programada", 1), ("_id", 1)],
        name="ix_agenda_s08")
    b.iniciativas.insert_many([
        {"_id": "INI-001", "nombre": "Taller circular didáctico"},
        {"_id": "INI-002", "nombre": "Comercio digital didáctico"}])
    b.cupos.insert_one({"_id": "C-001", "estado": "disponible",
                       "fecha_programada": datetime(2026, 12, 1, 14, tzinfo=timezone.utc),
                       "temas": ["modelo_negocio", "flujo_de_caja"]})


if __name__ == "__main__":
    cliente, b = abrir()
    try:
        preparar(b)
        print("Base de laboratorio preparada sin modificar E06 ni E07")
    finally:
        cliente.close()
