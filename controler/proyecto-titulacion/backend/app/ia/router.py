"""Rutas /v1: análisis con IA, compatibles con el frontend existente."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Participante
from ..mongo import AudioNoEncontrado, existe_audio, obtener_audio
from ..schemas import AnalisisCreate, AnalisisIAOut
from . import clasificadores, cliente, service

router = APIRouter(prefix="/v1", tags=["IA"])


@router.get("/estado")
def estado_ia() -> dict[str, object]:
    return {
        "modo": settings.analisis_modo,
        "servicio": cliente.estado_ia(),
        "clasificadores": clasificadores.modelos_locales.estado(),
    }


@router.get("/models")
def modelos() -> dict[str, object]:
    remotos = cliente.modelos_ia()
    locales = [
        {
            "id": nombre,
            "object": "model",
            "owned_by": "backend",
            "estado": "disponible" if clasificadores.modelos_locales.bundle else "no_disponible",
            "detalle": clasificadores.modelos_locales.error or "Modelo cargado.",
        }
        for nombre in ("SVM", "Random Forest")
    ]
    return {
        "object": "list",
        "data": list(remotos.get("data", [])) + locales,
    }


@router.post("/analisis", response_model=AnalisisIAOut)
def analizar_con_ia(
    datos: AnalisisCreate, db: Session = Depends(get_db)
) -> AnalisisIAOut:
    if db.get(Participante, datos.participante_id) is None:
        raise HTTPException(status_code=404, detail="Participante no encontrado.")
    if not datos.audio_id:
        raise HTTPException(
            status_code=422, detail="El análisis con IA requiere un audioId."
        )
    if not existe_audio(datos.audio_id):
        raise HTTPException(status_code=404, detail="El audio referenciado no existe en MongoDB.")

    try:
        archivo = obtener_audio(datos.audio_id)
    except AudioNoEncontrado as exc:
        raise HTTPException(status_code=404, detail="Audio no encontrado.") from exc

    try:
        contenido = archivo.read()
        metadata = archivo.metadata or {}
        nombre = str(metadata.get("nombre") or datos.audio_nombre or "muestra-audio")
        content_type = str(metadata.get("content_type") or "application/octet-stream")
    finally:
        archivo.close()

    try:
        resultado = service.analizar(datos, contenido, nombre, content_type)
    except cliente.ServicioIANoDisponible as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    ia = resultado.get("ia") or {}
    return AnalisisIAOut(
        resultado=resultado,
        tarea=datos.tarea,
        duracion_seg=datos.duracion_seg,
        origen_audio=datos.origen_audio,
        fecha=datetime.now(timezone.utc),
        audio_id=datos.audio_id,
        audio_nombre=datos.audio_nombre or nombre,
        audio_url=f"/api/audios/{datos.audio_id}",
        fuente="modelo",
        estado=ia.get("estado", "parcial"),
        modelo=(ia.get("wav2vec2") or {}).get("modelo"),
    )
