"""Traslado a PyMongo de A y B. Solo lectura y sin hint."""
from datetime import datetime, timezone


def agenda(coleccion, dataset, inicio, fin, ultimo=None, tam=7):
    if not 1 <= tam <= 100 or inicio >= fin:
        raise ValueError("Página o intervalo inválido")
    filtro = {"dataset": dataset, "estado": "programada",
              "fecha_programada": {"$gte": inicio, "$lt": fin}}
    if ultimo is not None:
        filtro = {"$and": [filtro, {"$or": [
            {"fecha_programada": {"$gt": ultimo["fecha_programada"]}},
            {"fecha_programada": ultimo["fecha_programada"],
             "_id": {"$gt": ultimo["_id"]}}]}]}
    return list(coleccion.find(filtro, {"_id": 1, "fecha_programada": 1,
                                      "iniciativa_id": 1})
                .sort([("fecha_programada", 1), ("_id", 1)]).limit(tam))


def por_tema(coleccion, dataset, tema="flujo_de_caja"):
    # Laboratorio acotado de 12.000 docs; producción también pagina B.
    filas = list(coleccion.find({"dataset": dataset, "temas": tema},
                              {"_id": 1, "iniciativa_id": 1, "temas": 1})
                .sort("_id", 1).limit(500))
    if len(filas) == 500:
        raise ValueError("La salida puede estar truncada. Pagina B antes de comparar.")
    return filas


def ventana_s07():
    return (datetime(2026, 10, 15, 13, tzinfo=timezone.utc),
            datetime(2026, 10, 17, 13, tzinfo=timezone.utc))
