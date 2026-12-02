"""Solo lectura sobre el snapshot E07; una URI distinta evita ampliar permisos S08."""
import os
from bson import json_util
from dotenv import load_dotenv
from pymongo import MongoClient
from consultas_e07 import agenda, por_tema, ventana_s07


if __name__ == "__main__":
    load_dotenv()
    uri = os.getenv("MONGODB_S07_URI", "")
    nombre = os.getenv("MONGODB_S07_DB", "emprendimiento_sena_s07")
    if not uri: raise SystemExit("Falta URI de solo lectura E07")
    with MongoClient(uri, tz_aware=True, timeoutMS=5000,
                     serverSelectionTimeoutMS=3000) as cliente:
        c = cliente[nombre].s07_carga_asesorias
        inicio, fin = ventana_s07()
        filas, token = [], None
        for pagina in range(2000):  # Límite de seguridad para este ensayo.
            p = agenda(c, "S07_UE_EMULADA", inicio, fin, token)
            if not p: break
            filas.extend(p); token = p[-1]
        else: raise RuntimeError("Demasiadas páginas; revisar contrato")
        temas = por_tema(c, "S07_UE_EMULADA")
        # Imprimir evidencia para comparar con los archivos propios de E07.
        print(json_util.dumps({"idsA": [x["_id"] for x in filas],
                          "idsB": [x["_id"] for x in temas],
                          "A": len(filas), "B": len(temas),
                          "filasA": filas, "filasB": temas},
                          json_options=json_util.CANONICAL_JSON_OPTIONS))
