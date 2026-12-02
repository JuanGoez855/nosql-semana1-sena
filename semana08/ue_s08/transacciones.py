"""Core API: límites explícitos y ningún reintento de errores de negocio."""
import time
import pymongo
from pymongo import ReadPreference
from pymongo.errors import PyMongoError
from pymongo.read_concern import ReadConcern
from pymongo.write_concern import WriteConcern
from .dominio import ResultadoPendiente


def abortar(sesion):
    if sesion.in_transaction:
        try:
            sesion.abort_transaction()
        except PyMongoError:
            pass  # No se sustituye la causa original ni se registra la URI.


def ejecutar(cliente, trabajo):
    # 20 s de presupuesto de llamadas MongoDB, tres cuerpos y tres commits
    # como máximo por cuerpo. El driver puede hacer reintentos internos.
    with pymongo.timeout(20), cliente.start_session() as sesion:
        for intento in range(3):
            sesion.start_transaction(
                read_concern=ReadConcern("snapshot"),
                write_concern=WriteConcern("majority", wtimeout=3000),
                read_preference=ReadPreference.PRIMARY,
                max_commit_time_ms=3000,
            )
            try:
                resultado = trabajo(sesion)
            except Exception as error:
                abortar(sesion)
                if (isinstance(error, PyMongoError)
                        and error.has_error_label("TransientTransactionError")
                        and intento < 2):
                    time.sleep(0.05 * (intento + 1))
                    continue
                raise
            try:
                for confirmacion in range(3):
                    try:
                        sesion.commit_transaction()
                        return resultado
                    except PyMongoError as error:
                        if error.has_error_label("UnknownTransactionCommitResult"):
                            if confirmacion < 2:
                                time.sleep(0.05 * (confirmacion + 1))
                                continue  # MISMA sesión y MISMA transacción.
                            raise ResultadoPendiente(
                                "Conciliar o repetir con igual id_operacion"
                            ) from None
                        raise
            except PyMongoError as error:
                abortar(sesion)
                if (error.has_error_label("TransientTransactionError")
                        and intento < 2):
                    time.sleep(0.05 * (intento + 1))
                    continue
                raise
    raise ResultadoPendiente("Revisar la misma operación; no crear otra clave")
