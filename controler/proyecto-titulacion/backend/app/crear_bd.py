
from pymongo import MongoClient, ASCENDING
from datetime import datetime, timezone

# Conexión local
cliente = MongoClient(
    "mongodb://localhost:27017/",
    serverSelectionTimeoutMS=5000
)

# Comprobar conexión
cliente.admin.command("ping")

# Crear/seleccionar base de datos
db = cliente["evaluacion_habla"]

# Crear colecciones
colecciones = [
    "usuarios",
    "participantes",
    "evaluaciones",
    "audios",
    "resultados",
    "fonemas"
]

for nombre in colecciones:
    if nombre not in db.list_collection_names():
        db.create_collection(nombre)
        print(f"Colección creada: {nombre}")

# Crear índices
db.usuarios.create_index(
    [("correo", ASCENDING)],
    unique=True
)

db.participantes.create_index(
    [("codigo", ASCENDING)],
    unique=True
)

db.evaluaciones.create_index(
    [("participante_id", ASCENDING)]
)

db.audios.create_index(
    [("evaluacion_id", ASCENDING)]
)

db.resultados.create_index(
    [("evaluacion_id", ASCENDING)]
)

db.fonemas.create_index(
    [("simbolo", ASCENDING)],
    unique=True
)

print("\nBase de datos preparada correctamente.")
print("Base de datos:", db.name)
print("Colecciones:", db.list_collection_names())

cliente.close()
