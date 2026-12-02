from pymongo.errors import DuplicateKeyError, PyMongoError
from .dominio import ResultadoPendiente, respuesta_repetida
from .transacciones import ejecutar


class Servicio:
    def __init__(self, cliente, repositorio):
        self.cliente, self.repo = cliente, repositorio

    def ejecutar(self, solicitud, fallo=False):
        solicitud.validar()
        try:
            return ejecutar(self.cliente,
                            lambda s: self.repo.aplicar(solicitud, s, fallo))
        except DuplicateKeyError:
            # Un competidor pudo confirmar la misma clave. Leer fuera de la
            # transacción abortada y comparar la carga; nunca repetir con otra ID.
            try:
                anterior = self.repo.consultar_operacion(solicitud.id_operacion)
            except PyMongoError:
                anterior = None
            if anterior:
                return respuesta_repetida(anterior, solicitud)
            raise ResultadoPendiente("Duplicado sin resultado conciliado") from None
        except PyMongoError:
            raise ResultadoPendiente(
                "Error técnico: consultar con igual id_operacion"
            ) from None
