"""Defecto E08: reserva sin transacción con "leer y luego escribir por _id".

DEFECTO (versión ingenua, NO usar):
    1. leer el cupo y comprobar en Python que está "disponible"
    2. update_one({_id: cupo}) -> reservado + asesoria_id
    3. insert_one(asesoría)            (sin sesión ni transacción)

Intercalación forzada con dos hilos reales (T0 y T1):
    T0 lee disponible | T1 lee disponible | T0 escribe cupo e inserta A0 |
    T1 sobrescribe el cupo con A1 e intenta insertar A1
El índice único parcial uq_cupo_activo rechaza A1, pero el cupo ya quedó
apuntando a A1, que no existe, y A0 quedó huérfana: se rompe la invariante.

CORRECCIÓN: la reserva del kit (Servicio) reclama el cupo con filtro de estado
esperado dentro de una transacción con la asesoría y la operación.
PRUEBA POSTERIOR: misma contienda contra Servicio -> 1 éxito, 1 rechazo y la
invariante se conserva (además de tests.integracion test_02 en 5 rondas).

Uso, desde semana08:  python variante_defecto.py
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from threading import Barrier, Event
from uuid import uuid4

from pymongo.errors import DuplicateKeyError

from evidencias_util import foto, guardar
from ue_s08.conexion import abrir
from ue_s08.dominio import ReglaNegocio, Solicitud
from ue_s08.repositorio import Repositorio
from ue_s08.servicio import Servicio

FECHA = datetime(2026, 12, 2, 14, tzinfo=timezone.utc)


def nuevo_cupo(b, prefijo):
    cupo = f"{prefijo}-{uuid4().hex[:12]}"
    b.cupos.insert_one({"_id": cupo, "estado": "disponible",
                        "fecha_programada": FECHA, "temas": ["flujo_de_caja"]})
    return cupo


def invariante(b, cupo_id):
    """Un cupo reservado apunta a una asesoría programada suya; máx. 1 programada."""
    cupo = b.cupos.find_one({"_id": cupo_id})
    programadas = b.asesorias.count_documents({"cupo_id": cupo_id, "estado": "programada"})
    if cupo["estado"] == "reservado":
        apuntada = b.asesorias.find_one({"_id": cupo.get("asesoria_id")})
        apunta_bien = bool(apuntada and apuntada["estado"] == "programada" and apuntada["cupo_id"] == cupo_id)
    else:
        apunta_bien = "asesoria_id" not in cupo
    return {"cupo_apunta_a_asesoria_valida": apunta_bien,
            "asesorias_programadas": programadas,
            "cumple": apunta_bien and programadas <= 1}


def reserva_defectuosa(b, cupo_id, n, barrera, turno_t0_terminado):
    asesoria_id = f"DEF-A{n}-{uuid4().hex[:8]}"
    leido = b.cupos.find_one({"_id": cupo_id})               # 1. leer
    barrera.wait(timeout=5)                                    # ambos leyeron "disponible"
    if n == 1:
        turno_t0_terminado.wait(timeout=10)                    # T1 escribe después de T0
    try:
        if leido["estado"] != "disponible":                    # comprobación en Python
            return {"hilo": n, "resultado": "rechazo", "asesoria_id": None}
        b.cupos.update_one({"_id": cupo_id},                   # 2. escribir SOLO por _id
                           {"$set": {"estado": "reservado", "asesoria_id": asesoria_id}})
        b.asesorias.insert_one({                               # 3. sin transacción
            "_id": asesoria_id, "id_operacion": "DEF-OP-" + asesoria_id,
            "dataset": "S08_UE_EMULADA", "cupo_id": cupo_id,
            "iniciativa_id": f"INI-00{n + 1}", "fecha_programada": leido["fecha_programada"],
            "estado": "programada", "fecha_creacion": datetime.now(timezone.utc)})
        return {"hilo": n, "resultado": "exito_confirmado", "asesoria_id": asesoria_id}
    except DuplicateKeyError:
        return {"hilo": n, "resultado": "error_indice_unico_uq_cupo_activo", "asesoria_id": asesoria_id}
    finally:
        if n == 0:
            turno_t0_terminado.set()


def reserva_corregida(servicio, cupo_id, n, barrera):
    s = Solicitud(f"DEF-RES-{cupo_id}-{n}", "reservar", cupo_id, f"INI-00{n + 1}")
    barrera.wait(timeout=5)
    try:
        r = servicio.ejecutar(s)
        return {"hilo": n, "resultado": "exito_confirmado", "asesoria_id": r["asesoria_id"]}
    except ReglaNegocio as e:
        return {"hilo": n, "resultado": "rechazo", "mensaje": str(e)}


def main():
    cliente, b = abrir()
    try:
        evidencia = {}

        cupo = nuevo_cupo(b, "DEF")
        antes = foto(b, cupo)
        barrera, evento = Barrier(2), Event()
        with ThreadPoolExecutor(max_workers=2) as pool:
            respuestas = [f.result(timeout=25) for f in
                          [pool.submit(reserva_defectuosa, b, cupo, i, barrera, evento) for i in range(2)]]
        evidencia["defecto"] = {"cupo": cupo, "antes": antes, "respuestas": respuestas,
                                "despues": foto(b, cupo), "invariante": invariante(b, cupo)}

        servicio = Servicio(cliente, Repositorio(b))
        cupo2 = nuevo_cupo(b, "COR")
        antes2 = foto(b, cupo2)
        barrera2 = Barrier(2)
        with ThreadPoolExecutor(max_workers=2) as pool:
            respuestas2 = [f.result(timeout=25) for f in
                           [pool.submit(reserva_corregida, servicio, cupo2, i, barrera2) for i in range(2)]]
        evidencia["correccion"] = {"cupo": cupo2, "antes": antes2, "respuestas": respuestas2,
                                   "despues": foto(b, cupo2), "invariante": invariante(b, cupo2)}

        for k in ("defecto", "correccion"):
            e = evidencia[k]
            print(f"\n== {k} (cupo {e['cupo']}) ==")
            for r in e["respuestas"]:
                print(f"  hilo {r['hilo']}: {r['resultado']}  {r.get('asesoria_id') or ''}")
            print(f"  cupo.asesoria_id final: {e['despues']['cupo'].get('asesoria_id')}")
            print(f"  invariante: {e['invariante']}")
        guardar("defecto_y_correccion", evidencia)
    finally:
        cliente.close()


if __name__ == "__main__":
    main()
