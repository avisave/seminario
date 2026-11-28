"""Orquestación del análisis con IA sin romper el contrato de la interfaz."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from pydantic.alias_generators import to_camel

from ..config import settings
from ..schemas import AnalisisCreate
from . import clasificadores, cliente
from .features import vectorizar

NIVELES = {"adecuado", "leve", "revisar", "proceso"}


def a_camel(valor: Any) -> Any:
    if isinstance(valor, dict):
        return {
            (to_camel(clave) if "_" in clave else clave): a_camel(item)
            for clave, item in valor.items()
        }
    if isinstance(valor, list):
        return [a_camel(item) for item in valor]
    return valor


def _nivel_desde_modelos(modelos: list[dict[str, Any]]) -> str:
    for modelo in modelos:
        if modelo.get("entrenado") and modelo.get("prediccion") in NIVELES:
            return str(modelo["prediccion"])
    return "proceso"


def analizar(
    datos: AnalisisCreate,
    contenido: bytes,
    nombre: str,
    content_type: str = "application/octet-stream",
) -> dict[str, Any]:
    """Devuelve el dict `resultado` esperado por ResultadosPanel, con sección IA."""
    inferencia = cliente.analizar_audio(
        contenido=contenido,
        nombre=nombre,
        content_type=content_type,
        texto_objetivo=datos.texto_objetivo,
        participante_id=datos.participante_id,
    )

    audio = inferencia.get("audio") or {}
    caracteristicas = inferencia.get("caracteristicas") or {}
    wav2vec2 = inferencia.get("wav2vec2") or {}
    alineacion = wav2vec2.get("alineacion_estimada") or {}
    duracion = float(audio.get("duracion_seg") or datos.duracion_seg or 0)
    embedding = (wav2vec2.get("embedding") or {}).get("media")

    vector = vectorizar(caracteristicas, duracion, datos.total_palabras, embedding)
    modelos = clasificadores.modelos_locales.predecir(vector)
    nivel = _nivel_desde_modelos(modelos)
    generado_en = datetime.now(timezone.utc).isoformat()

    observacion = (
        "Análisis técnico realizado sobre la muestra de audio real. "
        "Los valores descriptivos y las predicciones experimentales no constituyen "
        "un diagnóstico médico ni sustituyen la evaluación de un profesional."
    )

    habla: dict[str, Any] = {
        "esDemostracion": False,
        "generadoEn": generado_en,
        "nivel": nivel,
        "precision": None,
        "fonemasEvaluados": None,
        "omisiones": alineacion.get("omisiones_estimadas"),
        "sustituciones": alineacion.get("sustituciones_estimadas"),
        "distorsiones": None,
        "fonemas": [],
        "observaciones": observacion,
    }

    palabras_por_minuto = None
    if datos.total_palabras and duracion >= 5:
        palabras_por_minuto = round(datos.total_palabras / duracion * 60)

    lectura: dict[str, Any] = {
        "esDemostracion": False,
        "generadoEn": generado_en,
        "nivel": nivel,
        "palabrasPorMinuto": palabras_por_minuto,
        "precision": None,
        "omisiones": alineacion.get("omisiones_estimadas"),
        "sustituciones": alineacion.get("sustituciones_estimadas"),
        "repeticiones": None,
        "tiempoSeg": round(duracion, 2),
        "totalPalabras": datos.total_palabras,
        "observaciones": observacion,
    }

    estado_clasificadores = clasificadores.modelos_locales.estado()
    matriz = next(
        (
            modelo["matrizConfusion"]
            for modelo in modelos
            if modelo.get("matrizConfusion")
        ),
        None,
    )
    indicadores = [
        {
            "modelo": modelo["nombre"],
            "etiqueta": modelo.get("prediccion"),
            "confianza": modelo.get("probabilidades"),
            "clases": modelo.get("clases"),
        }
        for modelo in modelos
        if modelo.get("entrenado")
    ]

    ia: dict[str, Any] = {
        "estado": inferencia.get("estado", "parcial"),
        "fuente": inferencia.get("fuente", "audio_real"),
        "modo": settings.analisis_modo,
        "generadoEn": inferencia.get("generado_en"),
        "audio": audio,
        "caracteristicas": caracteristicas,
        "wav2vec2": wav2vec2,
        "vector": {
            "cantidad": len(vector["nombres"]),
            "nombres": vector["nombres"],
            "usaEmbedding": bool(embedding),
        },
        "modelos": modelos,
        "matrizConfusion": a_camel(matriz) if matriz else None,
        "indicadores": a_camel(indicadores),
        "entrenamiento": {
            "entrenado": estado_clasificadores["entrenado"],
            "fuente": estado_clasificadores["fuente"],
            "detalle": estado_clasificadores["detalle"],
            "metricas": a_camel(estado_clasificadores["metricas"]),
        },
        "advertencias": inferencia.get("advertencias", []),
    }

    return {"habla": habla, "lectura": lectura, "ia": a_camel(ia)}
