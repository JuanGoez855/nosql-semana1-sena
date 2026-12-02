"""A4 - Secuencia de la CLI con el cupo C-001 (pasos 3 y 4 del material).

Ejecuta la CLI real como proceso aparte, toma el asesoria_id de la salida
(no se inventa) y guarda el estado del cupo antes y después.
Repetible: las claves RES-001, CAN-001 y RES-002 son idempotentes; en una
segunda corrida devuelven su respuesta histórica con "repetida": true.

Uso, desde semana08:  python secuencia_cli.py
"""
import json
import subprocess
import sys

from evidencias_util import foto, guardar
from ue_s08.conexion import abrir

CODIGOS = {0: "resultado", 2: "regla_de_negocio", 3: "pendiente", 4: "configuracion_o_conexion"}


def cli(*args):
    p = subprocess.run([sys.executable, "-m", "ue_s08.cli", *args],
                       capture_output=True, text=True, encoding="utf-8")
    try:
        salida = json.loads(p.stdout.strip().splitlines()[-1])
    except (IndexError, json.JSONDecodeError):
        salida = {"sin_json": True}
    paso = {"comando": "python -m ue_s08.cli " + " ".join(args),
            "codigo": p.returncode, "tipo": CODIGOS.get(p.returncode, "otro"), "salida": salida}
    print(f"[{p.returncode}] {paso['comando']}\n     -> {json.dumps(salida, ensure_ascii=False)}")
    return paso


def main():
    cliente, b = abrir()
    try:
        antes = foto(b, "C-001")
    finally:
        cliente.close()

    pasos = []
    pasos.append(cli("reservar", "--operacion", "RES-001", "--cupo", "C-001", "--iniciativa", "INI-001"))
    asesoria = pasos[-1]["salida"].get("asesoria_id")
    if not asesoria:
        raise SystemExit("No se obtuvo asesoria_id de RES-001; revisar la salida anterior")
    pasos.append(cli("reservar", "--operacion", "RES-001", "--cupo", "C-001", "--iniciativa", "INI-001"))
    pasos.append(cli("consultar", "--operacion", "RES-001"))
    pasos.append(cli("reservar", "--operacion", "RES-001", "--cupo", "C-001", "--iniciativa", "INI-002"))
    pasos.append(cli("reservar", "--operacion", "RES-X", "--cupo", '{"$ne": null}', "--iniciativa", "INI-001"))
    pasos.append(cli("cancelar", "--operacion", "CAN-001", "--cupo", "C-001", "--iniciativa", "INI-001",
                     "--asesoria", asesoria))
    pasos.append(cli("cancelar", "--operacion", "CAN-001", "--cupo", "C-001", "--iniciativa", "INI-001",
                     "--asesoria", asesoria))
    pasos.append(cli("reservar", "--operacion", "RES-002", "--cupo", "C-001", "--iniciativa", "INI-002"))
    pasos.append(cli("cancelar", "--operacion", "CAN-002", "--cupo", "C-001", "--iniciativa", "INI-001",
                     "--asesoria", asesoria))
    pasos.append(cli("consultar", "--operacion", "RES-001"))

    cliente, b = abrir()
    try:
        despues = foto(b, "C-001")
    finally:
        cliente.close()
    print("\nEstado final de C-001:", json.dumps(
        {"estado": despues["cupo"]["estado"], "asesoria_id": despues["cupo"].get("asesoria_id"),
         "asesorias": [(a["_id"], a["estado"]) for a in despues["asesorias"]]}, ensure_ascii=False))
    guardar("secuencia_cli", {"antes": antes, "pasos": pasos, "despues": despues})


if __name__ == "__main__":
    main()
