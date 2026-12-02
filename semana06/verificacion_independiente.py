"""Cálculo independiente de R01-R04 (sin MongoDB) para contrastar E06.

Uso, desde la carpeta semana06:
    python verificacion_independiente.py

Lee los mismos archivos EJSON del kit y aplica las reglas de la guía con
Python puro. No es la salida ejecutada: es la predicción con la que se
compara lo que devuelve mongosh.
"""
import json
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

DATOS = Path(__file__).resolve().parent / "datos"
INICIO = datetime(2026, 9, 1, 5, 0, tzinfo=timezone.utc)
CORTE = datetime(2026, 10, 6, 13, 0, tzinfo=timezone.utc)
BOGOTA = timezone(timedelta(hours=-5))  # Colombia no usa horario de verano


def leer(nombre):
    with open(DATOS / f"{nombre}.ejson.json", encoding="utf-8") as f:
        return json.load(f)


def fecha(valor):
    """Convierte {"$date": "..."} en datetime; cualquier otro tipo -> None."""
    if isinstance(valor, dict) and "$date" in valor:
        return datetime.fromisoformat(valor["$date"].replace("Z", "+00:00"))
    return None


def escenario(nombre):
    if nombre == "ref":
        cierres = {c["_id"]: c["fecha_fin"] for c in leer("cierres_ref")}
        asesorias = leer("p05_asesorias")
        for a in asesorias:
            if a["_id"] in cierres:
                a["fecha_fin"] = cierres[a["_id"]]
        return asesorias, leer("p05_iniciativas")
    return leer(f"{nombre}_asesorias"), leer(f"{nombre}_iniciativas")


def reportes(asesorias, iniciativas):
    nombres = {i["_id"]: i["nombre"] for i in iniciativas}

    cohorte = [a for a in asesorias
               if a["estado"] == "realizada"
               and fecha(a.get("fecha_realizacion"))
               and INICIO <= fecha(a["fecha_realizacion"]) < CORTE]

    # R01
    r01 = Counter()
    for a in cohorte:
        mes = fecha(a["fecha_realizacion"]).astimezone(BOGOTA).strftime("%Y-%m")
        sector = (a.get("iniciativa_snapshot") or {}).get("sector") or "sin_sector"
        r01[(mes, sector)] += 1
    r01 = [{"mes": m, "sector": s, "asesorias": n} for (m, s), n in sorted(r01.items())]

    # R02
    conteo = Counter(a["iniciativa_id"] for a in asesorias
                     if a["estado"] in ("programada", "realizada")
                     and fecha(a.get("fecha_programada"))
                     and INICIO <= fecha(a["fecha_programada"]) < CORTE)
    top = sorted(conteo.items(), key=lambda kv: (-kv[1], kv[0]))[:5]
    r02 = [{"iniciativa_id": i, "nombre": nombres.get(i, "Sin coincidencia"),
            "coincide": i in nombres, "asesorias": n} for i, n in top]

    # R03
    pendientes = [a for a in asesorias
                  if a["estado"] == "programada"
                  and fecha(a.get("fecha_programada"))
                  and fecha(a["fecha_programada"]) < CORTE]
    pendientes.sort(key=lambda a: (fecha(a["fecha_programada"]), a["_id"]))
    r03 = [{"asesoria_id": a["_id"], "iniciativa_id": a["iniciativa_id"],
            "fecha_programada": a["fecha_programada"]["$date"],
            "atraso_horas": (CORTE - fecha(a["fecha_programada"])).total_seconds() / 3600}
           for a in pendientes]

    # R04
    validas, excluidas = [], []
    for a in sorted(cohorte, key=lambda x: x["_id"]):
        ini, fin = fecha(a["fecha_realizacion"]), fecha(a.get("fecha_fin"))
        if fin is not None and ini <= fin <= CORTE:
            validas.append((fin - ini).total_seconds() / 60)
        else:
            excluidas.append(a["_id"])
    r04 = [] if not cohorte else [{
        "poblacion": len(cohorte), "n_valida": len(validas), "excluidas": excluidas,
        "total_min": sum(validas),
        "media_min": sum(validas) / len(validas) if validas else None}]

    return {"R01": r01, "R02": r02, "R03": r03, "R04": r04}


if __name__ == "__main__":
    for esc in ("control", "ref"):
        print(f"===== {esc} =====")
        for rid, filas in reportes(*escenario(esc)).items():
            print(rid)
            for fila in filas:
                print("  ", fila)
