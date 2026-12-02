from datetime import datetime, timezone
from uuid import uuid5, NAMESPACE_URL
from pymongo import ReturnDocument
from .dominio import ReglaNegocio, FalloDidactico, respuesta_repetida


class Repositorio:
    def __init__(self, base):
        self.base = base

    def consultar_operacion(self, id_operacion):
        return self.base.operaciones.find_one({"_id": id_operacion})

    def aplicar(self, solicitud, sesion, fallo=False):
        b = self.base
        anterior = b.operaciones.find_one(
            {"_id": solicitud.id_operacion}, session=sesion)
        if anterior:
            return respuesta_repetida(anterior, solicitud)
        if not b.iniciativas.find_one(
                {"_id": solicitud.iniciativa_id}, session=sesion):
            raise ReglaNegocio("Iniciativa inexistente")
        ahora = datetime.now(timezone.utc)
        if solicitud.accion == "reservar":
            # Es determinista y no depende del intento de la transacción.
            asesoria_id = "A8-" + str(uuid5(NAMESPACE_URL, solicitud.id_operacion))
            cupo = b.cupos.find_one_and_update(
                {"_id": solicitud.cupo_id, "estado": "disponible"},
                {"$set": {"estado": "reservado", "asesoria_id": asesoria_id}},
                return_document=ReturnDocument.AFTER, session=sesion,
            )
            if cupo is None:
                raise ReglaNegocio("Cupo no disponible")
            if fallo:
                raise FalloDidactico("Fallo entre escrituras")
            b.asesorias.insert_one({
                "_id": asesoria_id, "id_operacion": solicitud.id_operacion,
                "dataset": "S08_UE_EMULADA", "cupo_id": solicitud.cupo_id,
                "iniciativa_id": solicitud.iniciativa_id,
                "fecha_programada": cupo["fecha_programada"],
                "temas": cupo["temas"], "estado": "programada",
                "fecha_creacion": ahora, "schema_version": 1,
            }, session=sesion)
            estado = "programada"
        else:
            asesoria_id = solicitud.asesoria_id
            r = b.asesorias.update_one(
                {"_id": asesoria_id, "cupo_id": solicitud.cupo_id,
                 "iniciativa_id": solicitud.iniciativa_id, "estado": "programada"},
                {"$set": {"estado": "cancelada", "fecha_cancelacion": ahora}},
                session=sesion,
            )
            if r.modified_count != 1:
                raise ReglaNegocio("Asesoría no cancelable para esta iniciativa")
            if fallo:
                raise FalloDidactico("Fallo antes de liberar el cupo")
            r = b.cupos.update_one(
                {"_id": solicitud.cupo_id, "estado": "reservado",
                 "asesoria_id": asesoria_id},
                {"$set": {"estado": "disponible"}, "$unset": {"asesoria_id": ""}},
                session=sesion,
            )
            if r.modified_count != 1:
                raise ReglaNegocio("La reserva del cupo no corresponde a la asesoría")
            estado = "cancelada"
        resultado = {"asesoria_id": asesoria_id, "cupo_id": solicitud.cupo_id,
                     "estado": estado, "repetida": False}
        b.operaciones.insert_one({
            "_id": solicitud.id_operacion, "solicitud": solicitud.carga(),
            "resultado": resultado, "fecha": ahora,
        }, session=sesion)
        return resultado
