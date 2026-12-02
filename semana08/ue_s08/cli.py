import argparse
import json
from pymongo.errors import PyMongoError
from .conexion import abrir
from .dominio import Solicitud, ReglaNegocio, ResultadoPendiente
from .repositorio import Repositorio
from .servicio import Servicio


def main():
    p = argparse.ArgumentParser(description="Reserva didáctica S08")
    p.add_argument("accion", choices=["reservar", "cancelar", "consultar"])
    p.add_argument("--operacion", required=True)
    p.add_argument("--cupo", default="")
    p.add_argument("--iniciativa", default="")
    p.add_argument("--asesoria", default="")
    args = p.parse_args()
    cliente = None
    try:
        cliente, b = abrir()
        repo = Repositorio(b)
        if args.accion == "consultar":
            from .dominio import identificador
            anterior = repo.consultar_operacion(identificador(args.operacion))
            print(json.dumps({"registrada": anterior is not None,
                              "resultado": anterior["resultado"] if anterior else None}))
        else:
            s = Solicitud(args.operacion, args.accion, args.cupo,
                          args.iniciativa, args.asesoria)
            print(json.dumps(Servicio(cliente, repo).ejecutar(s)))
        return 0
    except ReglaNegocio as e:
        print(json.dumps({"tipo": "rechazo", "mensaje": str(e)})); return 2
    except ResultadoPendiente:
        print(json.dumps({"tipo": "pendiente", "id_operacion": args.operacion,
                          "accion": "Consultar o repetir la MISMA solicitud"})); return 3
    except (PyMongoError, ValueError):
        print(json.dumps({"tipo": "configuracion_o_conexion",
                          "accion": "Revisar con instructor; conservar la clave"})); return 4
    finally:
        if cliente is not None:
            cliente.close()


if __name__ == "__main__":
    raise SystemExit(main())
