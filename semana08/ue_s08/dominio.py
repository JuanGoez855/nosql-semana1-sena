from dataclasses import dataclass, asdict
import re


class ReglaNegocio(Exception):
    pass


class ResultadoPendiente(Exception):
    """No afirmar fracaso: conciliar por la misma clave de operación."""


class FalloDidactico(Exception):
    pass


def identificador(valor: str) -> str:
    if not isinstance(valor, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", valor):
        raise ReglaNegocio("Identificador inválido")
    return valor


@dataclass(frozen=True)
class Solicitud:
    id_operacion: str
    accion: str
    cupo_id: str
    iniciativa_id: str
    asesoria_id: str = ""

    def validar(self):
        for x in (self.id_operacion, self.cupo_id, self.iniciativa_id):
            identificador(x)
        if self.accion not in {"reservar", "cancelar"}:
            raise ReglaNegocio("Acción inválida")
        if self.accion == "cancelar":
            identificador(self.asesoria_id)
        elif self.asesoria_id:
            raise ReglaNegocio("La reserva genera su asesoria_id")
        return self

    def carga(self):
        d = asdict(self)
        d.pop("id_operacion")
        return d


def respuesta_repetida(operacion, solicitud):
    if operacion["solicitud"] != solicitud.carga():
        raise ReglaNegocio("Clave reutilizada con una solicitud diferente")
    return {**operacion["resultado"], "repetida": True}
