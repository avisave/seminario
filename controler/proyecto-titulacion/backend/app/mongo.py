"""Almacenamiento de audios en MongoDB mediante GridFS."""

from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId
from gridfs import GridFSBucket
from gridfs.errors import NoFile
from pymongo import MongoClient

from .config import settings

client = MongoClient(settings.mongo_url, serverSelectionTimeoutMS=3000)
mongo_db = client[settings.mongo_db]
fs = GridFSBucket(mongo_db, bucket_name="audios")


class AudioNoEncontrado(Exception):
    pass


def ping_mongo() -> bool:
    try:
        client.admin.command("ping")
        return True
    except Exception:
        return False


def guardar_audio(
    contenido: bytes,
    nombre: str,
    content_type: str,
    metadata: dict[str, Any] | None = None,
) -> str:
    datos = {
        "nombre": nombre,
        "content_type": content_type or "application/octet-stream",
        "fecha_carga": datetime.now(timezone.utc).isoformat(),
    }
    if metadata:
        datos.update(metadata)

    file_id = fs.upload_from_stream(nombre, contenido, metadata=datos)
    return str(file_id)


def obtener_audio(audio_id: str):
    try:
        object_id = ObjectId(audio_id)
    except (InvalidId, TypeError) as exc:
        raise AudioNoEncontrado(audio_id) from exc

    try:
        return fs.open_download_stream(object_id)
    except NoFile as exc:
        raise AudioNoEncontrado(audio_id) from exc


def existe_audio(audio_id: str) -> bool:
    try:
        ObjectId(audio_id)
    except (InvalidId, TypeError):
        return False
    return mongo_db["audios.files"].count_documents({"_id": ObjectId(audio_id)}, limit=1) > 0


def eliminar_audio(audio_id: str) -> bool:
    try:
        object_id = ObjectId(audio_id)
    except (InvalidId, TypeError):
        return False

    try:
        fs.delete(object_id)
        return True
    except NoFile:
        return False


def contar_audios() -> int:
    return mongo_db["audios.files"].count_documents({})


def eliminar_todos_los_audios() -> int:
    eliminados = 0
    for documento in mongo_db["audios.files"].find({}, {"_id": 1}):
        if eliminar_audio(str(documento["_id"])):
            eliminados += 1
    return eliminados
