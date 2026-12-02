import os
import re
from dotenv import load_dotenv
from pymongo import MongoClient, ReadPreference
from pymongo.read_concern import ReadConcern
from pymongo.write_concern import WriteConcern


def abrir():
    load_dotenv()
    uri = os.getenv("MONGODB_URI", "")
    nombre = os.getenv("MONGODB_DB", "")
    if not uri or not re.fullmatch(r"ue_s08_[a-z0-9_]{1,32}", nombre):
        raise ValueError("Configura URI y una base de laboratorio ue_s08_...")
    cliente = MongoClient(
        uri, appname="FormacionSENA-S08", tz_aware=True,
        serverSelectionTimeoutMS=3000, connectTimeoutMS=3000,
        timeoutMS=5000, maxPoolSize=10, retryWrites=True,
    )
    try:
        cliente.admin.command("ping")
        saludo = cliente.admin.command("hello")
        if not saludo.get("setName"):
            raise ValueError("Se requiere replica set para este laboratorio")
        base = cliente.get_database(
            nombre, read_preference=ReadPreference.PRIMARY,
            read_concern=ReadConcern("majority"),
            write_concern=WriteConcern("majority", wtimeout=3000),
        )
        return cliente, base
    except Exception:
        cliente.close()
        raise
