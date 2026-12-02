"""A1 / Paso 6 - Contraste de las consultas A y B de E07 trasladadas a PyMongo.

Solo lectura sobre emprendimiento_sena_s07. Compara documento por documento
(valores, tipos BSON y orden) con la línea base guardada en E07:
    ../semana07/salidas/linea_base.ejson.json
    ../semana07/salidas/paginacion.ejson.json

Uso, desde semana08 con el entorno activo:
    python contraste_e07.py
"""
import os
from pathlib import Path

from bson import json_util
from dotenv import load_dotenv
from pymongo import MongoClient

from consultas_e07 import agenda, por_tema, ventana_s07
from evidencias_util import guardar

S07 = Path(__file__).resolve().parent.parent / "semana07" / "salidas"
DATASET = "S07_UE_EMULADA"


def canon(doc):
    """Representación EJSON canónica: distingue Date de string e int de double."""
    return json_util.dumps(doc, json_options=json_util.CANONICAL_JSON_OPTIONS)


def comparar(esperado, obtenido):
    iguales = len(esperado) == len(obtenido) and all(
        canon(a) == canon(b) for a, b in zip(esperado, obtenido))
    primera = None
    if not iguales:
        for i in range(max(len(esperado), len(obtenido))):
            a = esperado[i] if i < len(esperado) else None
            b = obtenido[i] if i < len(obtenido) else None
            if a is None or b is None or canon(a) != canon(b):
                primera = {"fila": i, "esperado": a, "obtenido": b}
                break
    return {"esperadas": len(esperado), "obtenidas": len(obtenido),
            "iguales": iguales, "primeraDiferencia": primera}


def main():
    load_dotenv()
    uri = os.getenv("MONGODB_S07_URI") or os.getenv("MONGODB_URI", "")
    nombre = os.getenv("MONGODB_S07_DB", "emprendimiento_sena_s07")
    if not uri:
        raise SystemExit("Falta MONGODB_S07_URI (o MONGODB_URI) en .env")
    base_e07 = json_util.loads((S07 / "linea_base.ejson.json").read_text(encoding="utf-8"))
    pag_e07 = json_util.loads((S07 / "paginacion.ejson.json").read_text(encoding="utf-8"))

    with MongoClient(uri, tz_aware=True, timeoutMS=5000, serverSelectionTimeoutMS=3000) as cliente:
        c = cliente[nombre].s07_carga_asesorias
        inicio, fin = ventana_s07()

        # A completa recorriendo páginas por rango (token fecha + _id).
        filas, token, paginas = [], None, []
        for _ in range(2000):
            p = agenda(c, DATASET, inicio, fin, token)
            if not p:
                break
            paginas.append(p)
            filas.extend(p)
            token = p[-1]
        temas = por_tema(c, DATASET)

        # Variante defectuosa para la pregunta 7: token que solo guarda la fecha.
        p1 = paginas[0]
        solo_fecha = list(c.find(
            {"dataset": DATASET, "estado": "programada",
             "fecha_programada": {"$gt": p1[-1]["fecha_programada"], "$lt": fin}},
            {"_id": 1, "fecha_programada": 1, "iniciativa_id": 1})
            .sort([("fecha_programada", 1), ("_id", 1)]).limit(7))

    ids = lambda xs: [x["_id"] for x in xs]
    informe = {
        "fuente": {"base": nombre, "coleccion": "s07_carga_asesorias", "dataset": DATASET,
                   "ventanaA": [inicio, fin], "ordenA": "fecha_programada, _id", "ordenB": "_id",
                   "proyeccionA": ["_id", "fecha_programada", "iniciativa_id"],
                   "proyeccionB": ["_id", "iniciativa_id", "temas"]},
        "A": comparar(base_e07["A"], filas),
        "B": comparar(base_e07["B"], temas),
        "paginacion": {
            "pagina1": ids(paginas[0]),
            "pagina2": ids(paginas[1]),
            "igualPagina1E07": ids(paginas[0]) == pag_e07["paginas12"]["pagina1"],
            "igualPagina2E07": ids(paginas[1]) == pag_e07["paginas12"]["pagina2"],
            "empateEnElLimite": paginas[0][-1]["fecha_programada"] == paginas[1][0]["fecha_programada"],
            "paginasRecorridas": len(paginas),
        },
        "regresionTokenSoloFecha": {
            "pagina2": ids(solo_fecha),
            "citasPerdidas": [i for i in ids(paginas[1]) if i not in ids(solo_fecha)],
        },
    }
    resumen = {
        "A_iguales": informe["A"]["iguales"], "A_filas": informe["A"]["obtenidas"],
        "B_iguales": informe["B"]["iguales"], "B_filas": informe["B"]["obtenidas"],
        "pagina1_igual": informe["paginacion"]["igualPagina1E07"],
        "pagina2_igual": informe["paginacion"]["igualPagina2E07"],
        "empate": informe["paginacion"]["empateEnElLimite"],
        "perdidas_solo_fecha": informe["regresionTokenSoloFecha"]["citasPerdidas"],
    }
    print(json_util.dumps(resumen, indent=2))
    guardar("contraste_e07", informe)


if __name__ == "__main__":
    main()
