"""A3 - Contraste guiado en atomic_demo: actualizar solo por _id vs filtro condicional.

Dos hilos comparten el cliente. Cada uno LEE el documento (ve "disponible"),
espera en una barrera y luego ESCRIBE. Se repiten 5 rondas por variante con
fixtures nuevos; no se borra nada.

  - solo_id:     update_one({_id}, ...)                    -> ambos creen que ganaron
  - condicional: update_one({_id, estado: "disponible"}, ...) -> exactamente uno gana

Uso, desde semana08:  python demo_atomicidad.py
"""
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4

from ue_s08.conexion import abrir
from evidencias_util import guardar

RONDAS = 5


def ronda(col, variante):
    doc_id = "AD-" + uuid4().hex
    col.insert_one({"_id": doc_id, "estado": "disponible"})
    antes = col.find_one({"_id": doc_id})
    barrera = Barrier(2)

    def solicitante(n):
        leido = col.find_one({"_id": doc_id})["estado"]      # ambos leen "disponible"
        barrera.wait(timeout=5)                               # se solapan a propósito
        if leido != "disponible":
            return {"hilo": n, "leyo": leido, "confirmo_exito": False}
        filtro = {"_id": doc_id} if variante == "solo_id" else {"_id": doc_id, "estado": "disponible"}
        r = col.update_one(filtro, {"$set": {"estado": "reservado", "ganador": n}})
        return {"hilo": n, "leyo": leido, "modified_count": r.modified_count,
                "confirmo_exito": r.modified_count == 1}

    with ThreadPoolExecutor(max_workers=2) as pool:
        respuestas = [f.result(timeout=25) for f in [pool.submit(solicitante, i) for i in range(2)]]
    despues = col.find_one({"_id": doc_id})
    return {"doc": doc_id, "antes": antes, "respuestas": respuestas, "despues": despues,
            "exitos_confirmados": sum(r["confirmo_exito"] for r in respuestas)}


def main():
    cliente, b = abrir()
    try:
        resultado = {}
        for variante in ("solo_id", "condicional"):
            rondas = [ronda(b.atomic_demo, variante) for _ in range(RONDAS)]
            resultado[variante] = {
                "rondas": rondas,
                "exitos_por_ronda": [r["exitos_confirmados"] for r in rondas],
                "ganador_final_por_ronda": [r["despues"].get("ganador") for r in rondas],
            }
            print(f"{variante:12s} éxitos confirmados por ronda: {resultado[variante]['exitos_por_ronda']}"
                  f" | ganador final guardado: {resultado[variante]['ganador_final_por_ronda']}")
        guardar("atomicidad", resultado)
    finally:
        cliente.close()


if __name__ == "__main__":
    main()
