"""Microservicio de IA: expone inferencia de audio al backend existente.

Se comunica solo servidor→servidor (por defecto en 127.0.0.1:8001). El
navegador no habla con este servicio, por lo que no amplía el CORS actual.
"""

from datetime import datetime, timezone

from fastapi import FastAPI, File, Form, HTTPException, UploadFile, status

from .audio import ErrorDecodificacion, cargar_audio, extraer_caracteristicas
from .config import settings
from .wav2vec import Wav2Vec2Servicio

app = FastAPI(
    title=settings.app_name,
    description=(
        "Extracción de características acústicas e inferencia opcional con "
        "wav2vec 2.0. No genera diagnósticos clínicos."
    ),
    version=settings.app_version,
)

wav2vec = Wav2Vec2Servicio(settings)


@app.get("/health")
def health() -> dict[str, object]:
    estado_wav2vec = wav2vec.estado()
    return {
        "status": "ok",
        "modelo": settings.modelo,
        "wav2vec2": estado_wav2vec["estado"],
        "wav2vec2_detalle": estado_wav2vec["detalle"],
        "audio": "disponible",
    }


@app.get("/v1/models")
def modelos() -> dict[str, object]:
    estado_wav2vec = wav2vec.estado()
    return {
        "object": "list",
        "data": [
            {
                "id": settings.modelo,
                "object": "model",
                "owned_by": "wav2vec2",
                "tipo": "asr_embeddings",
                "estado": estado_wav2vec["estado"],
                "detalle": estado_wav2vec["detalle"],
            }
        ],
    }


@app.post("/v1/inferir")
async def inferir(
    audio: UploadFile = File(...),
    texto_objetivo: str | None = Form(default=None),
    participante_id: str | None = Form(default=None),
    incluir_wav2vec: bool = Form(default=True),
) -> dict[str, object]:
    contenido = await audio.read()
    if not contenido:
        raise HTTPException(status_code=422, detail="El archivo de audio está vacío.")
    if len(contenido) > settings.max_audio_bytes:
        raise HTTPException(status_code=413, detail="El audio supera el límite configurado.")

    try:
        muestra = cargar_audio(contenido, settings)
        caracteristicas = extraer_caracteristicas(muestra, settings)
    except ErrorDecodificacion as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    resultado_wav2vec = (
        wav2vec.inferir(muestra.y, muestra.sample_rate, texto_objetivo)
        if incluir_wav2vec
        else {
            "estado": "omitido",
            "modelo": settings.modelo,
            "detalle": "Inferencia wav2vec 2.0 omitida a petición del cliente.",
            "embedding": None,
            "transcripcion": None,
            "alineacion_estimada": None,
            "advertencias": [],
        }
    )

    advertencias: list[str] = [
        "Las características describen la señal de audio; no constituyen un diagnóstico."
    ]
    advertencias.extend(resultado_wav2vec.get("advertencias", []))

    estado = "completado"
    if resultado_wav2vec.get("estado") not in {"disponible", "cargado"}:
        estado = "parcial"
        advertencias.append(
            "wav2vec 2.0 no disponible: "
            + str(resultado_wav2vec.get("detalle", "sin detalle"))
        )

    if resultado_wav2vec.get("estado") == "disponible":
        resultado_wav2vec["estado"] = "completado"

    return {
        "estado": estado,
        "fuente": "audio_real",
        "generado_en": datetime.now(timezone.utc).isoformat(),
        "participante_id": participante_id,
        "audio": {
            "duracion_seg": muestra.duracion_seg,
            "sample_rate": muestra.sample_rate,
            "canales": muestra.canales,
            "metodo_decodificacion": muestra.metodo,
        },
        "caracteristicas": caracteristicas,
        "wav2vec2": resultado_wav2vec,
        "advertencias": advertencias,
        "version": settings.app_version,
    }
