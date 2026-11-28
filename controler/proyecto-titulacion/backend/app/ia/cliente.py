"""Cliente HTTP del backend hacia el microservicio de IA (servidor → servidor)."""

from __future__ import annotations

from typing import Any

import httpx

from ..config import settings


class ServicioIANoDisponible(Exception):
    pass


def _url(ruta: str) -> str:
    return f"{settings.ia_service_url.rstrip('/')}{ruta}"


def estado_ia() -> dict[str, Any]:
    try:
        with httpx.Client(timeout=min(5.0, settings.ia_timeout_s)) as cliente:
            respuesta = cliente.get(_url("/health"))
            respuesta.raise_for_status()
            return {"conectado": True, "detalle": respuesta.json()}
    except Exception as exc:
        return {"conectado": False, "detalle": str(exc)}


def modelos_ia() -> dict[str, Any]:
    try:
        with httpx.Client(timeout=min(5.0, settings.ia_timeout_s)) as cliente:
            respuesta = cliente.get(_url("/v1/models"))
            respuesta.raise_for_status()
            return respuesta.json()
    except Exception as exc:
        return {"object": "list", "data": [], "error": str(exc)}


def analizar_audio(
    contenido: bytes,
    nombre: str,
    content_type: str = "application/octet-stream",
    texto_objetivo: str | None = None,
    participante_id: str | None = None,
) -> dict[str, Any]:
    datos: dict[str, str] = {}
    if texto_objetivo:
        datos["texto_objetivo"] = texto_objetivo
    if participante_id:
        datos["participante_id"] = participante_id

    try:
        with httpx.Client(timeout=settings.ia_timeout_s) as cliente:
            respuesta = cliente.post(
                _url("/v1/inferir"),
                files={"audio": (nombre, contenido, content_type)},
                data=datos,
            )
            respuesta.raise_for_status()
            return respuesta.json()
    except httpx.HTTPStatusError as exc:
        detalle = exc.response.text[:300]
        raise ServicioIANoDisponible(
            f"El servicio de IA devolvió {exc.response.status_code}: {detalle}"
        ) from exc
    except Exception as exc:
        raise ServicioIANoDisponible(
            f"No se pudo contactar con el servicio de IA en {settings.ia_service_url}: {exc}"
        ) from exc
