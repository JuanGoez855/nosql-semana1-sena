"""Cálculo independiente de la semana 07 (sin MongoDB).

Reproduce en Python la misma generación de 01_carga.js y calcula lo que
deben devolver las consultas A y B y la paginación. Sirve como predicción
para contrastar con lo que devuelve mongosh.

Uso, desde la carpeta semana07:
    python verificacion_independiente.py
"""
from datetime import datetime, timedelta, timezone

BASE = datetime(2026, 10, 1, 13, 0, tzinfo=timezone.utc)
INI_A = datetime(2026, 10, 15, 13, 0, tzinfo=timezone.utc)
FIN_A = datetime(2026, 10, 17, 13, 0, tzinfo=timezone.utc)
TAM = 7


def carga(n=12000):
    for i in range(n):
        yield {
            "_id": f"BEN-{i:05d}",
            "iniciativa_id": f"INI-{1 + i % 15:03d}",
            "fecha_programada": BASE + timedelta(minutes=15 * (i // 4)),
            "estado": "programada" if i % 20 < 5 else "realizada" if i % 20 < 17 else "cancelada",
            "temas": ["modelo_negocio", "flujo_de_caja"] if i % 97 == 0 else ["modelo_negocio"],
        }


def iso(d):
    return d.strftime("%Y-%m-%dT%H:%M:%SZ")


def main():
    docs = list(carga())
    ventana = [d for d in docs if INI_A <= d["fecha_programada"] < FIN_A]
    a = sorted((d for d in ventana if d["estado"] == "programada"),
               key=lambda d: (d["fecha_programada"], d["_id"]))
    b = sorted((d for d in docs if "flujo_de_caja" in d["temas"]), key=lambda d: d["_id"])

    print("Documentos:", len(docs))
    print("Por estado:", {e: sum(d["estado"] == e for d in docs) for e in ("cancelada", "programada", "realizada")})
    print("Entradas del índice multikey {temas:1}:", sum(len(d["temas"]) for d in docs))
    print()
    print("A: documentos en la ventana (cualquier estado):", len(ventana))
    print("A: devueltos (programadas en la ventana):", len(a))
    print("A: primera", a[0]["_id"], iso(a[0]["fecha_programada"]), "| última", a[-1]["_id"], iso(a[-1]["fecha_programada"]))
    print("B: devueltos:", len(b), "| primera", b[0]["_id"], "| última", b[-1]["_id"])
    print()

    p1, p2 = a[:TAM], a[TAM:2 * TAM]
    ult = p1[-1]
    solo_fecha = [d for d in a if d["fecha_programada"] > ult["fecha_programada"]][:TAM]
    print("Página 1:", [d["_id"] for d in p1])
    print("Token:", ult["_id"], iso(ult["fecha_programada"]))
    print("Página 2:", [d["_id"] for d in p2])
    print("Página 2 con token solo fecha:", [d["_id"] for d in solo_fecha])
    print("Citas perdidas con token solo fecha:",
          [d["_id"] for d in p2 if d not in solo_fecha])
    n = 20
    print(f"Página {n} (desplazamiento {(n - 1) * TAM}):", [d["_id"] for d in a[(n - 1) * TAM:n * TAM]])
    tok = a[(n - 1) * TAM - 1]
    print(f"Token de la página {n - 1}:", tok["_id"], iso(tok["fecha_programada"]))


if __name__ == "__main__":
    main()
