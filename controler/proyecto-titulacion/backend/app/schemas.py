from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class APIModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


# ---------------------------------------------------------
# Participantes
# ---------------------------------------------------------
class ParticipanteBase(APIModel):
    nombre: str = Field(min_length=1, max_length=100)
    edad: int = Field(ge=3, le=18)
    curso: str = Field(default="", max_length=50)
    observaciones: str = Field(default="", max_length=300)


class ParticipanteCreate(ParticipanteBase):
    pass


class ParticipanteUpdate(ParticipanteBase):
    pass


class ParticipanteOut(ParticipanteBase):
    id: str
    codigo: str
    fecha_registro: datetime


# ---------------------------------------------------------
# Evaluaciones
# ---------------------------------------------------------
TipoEvaluacion = Literal["habla", "lectura", "combinado"]
EstadoEvaluacion = Literal["completada", "procesando", "revision"]
OrigenAudio = Literal["grabacion", "archivo"]


class EvaluacionCreate(APIModel):
    participante_id: str
    tipo: TipoEvaluacion
    tarea: str = Field(min_length=1, max_length=150)
    duracion_seg: int = Field(default=0, ge=0, le=7200)
    estado: EstadoEvaluacion = "completada"
    es_demostracion: bool = True
    origen_audio: OrigenAudio = "grabacion"
    resultado: dict[str, Any] | None = None
    audio_id: str | None = None
    audio_nombre: str | None = Field(default=None, max_length=255)


class EvaluacionOut(APIModel):
    id: str
    codigo: str
    participante_id: str
    tipo: TipoEvaluacion
    fecha: datetime
    duracion_seg: int
    estado: EstadoEvaluacion
    es_demostracion: bool
    tarea: str
    origen_audio: OrigenAudio
    resultado: dict[str, Any] | None
    audio_id: str | None
    audio_nombre: str | None


# ---------------------------------------------------------
# Análisis simulado
# ---------------------------------------------------------
class AnalisisOut(APIModel):
    resultado: dict[str, Any]
    tarea: str
    duracion_seg: int
    origen_audio: OrigenAudio
    fecha: datetime
    audio_id: str | None = None
    audio_nombre: str | None = None
    audio_url: str | None = None


class AnalisisIAOut(AnalisisOut):
    """Extensión aditiva para /v1; el frontend actual sigue leyendo AnalisisOut."""

    fuente: str = "modelo"
    estado: str = "completado"
    modelo: str | None = None


class AnalisisCreate(APIModel):
    participante_id: str
    tarea: str = Field(min_length=1, max_length=150)
    duracion_seg: int = Field(default=0, ge=0, le=7200)
    origen_audio: OrigenAudio = "grabacion"
    total_palabras: int | None = Field(default=None, ge=1, le=10000)
    audio_id: str | None = None
    audio_nombre: str | None = Field(default=None, max_length=255)
    texto_objetivo: str | None = Field(default=None, max_length=4000)


class DatosDemoCreate(APIModel):
    participantes: list[dict[str, Any]]
    evaluaciones: list[dict[str, Any]]
    configuracion: dict[str, Any]


# ---------------------------------------------------------
# Configuración
# ---------------------------------------------------------
class ConfiguracionOut(APIModel):
    institucion: str
    profesional: str
    correo: str
    idioma: str
    umbral_alerta: str
    notificaciones: bool
    mostrar_confianza: bool
    modo_demostracion: bool


class ConfiguracionUpdate(APIModel):
    institucion: str | None = Field(default=None, max_length=120)
    profesional: str | None = Field(default=None, max_length=120)
    correo: str | None = Field(default=None, max_length=120)
    idioma: str | None = Field(default=None, max_length=10)
    umbral_alerta: Literal["leve", "revisar"] | None = None
    notificaciones: bool | None = None
    mostrar_confianza: bool | None = None
    modo_demostracion: bool | None = None


# ---------------------------------------------------------
# Respuestas auxiliares
# ---------------------------------------------------------
class EstadoOut(APIModel):
    estado: str
    base_datos: str
    base_datos_estado: str
    mongodb: str
    mongodb_estado: str
    analisis: str
    version: str


class ConteoOut(APIModel):
    participantes: int
    evaluaciones: int
    audios: int
