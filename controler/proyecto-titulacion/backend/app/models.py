from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import SCHEMA, Base


def ahora_utc() -> datetime:
    return datetime.now(timezone.utc)


def nuevo_id() -> str:
    return str(uuid4())


class Participante(Base):
    __tablename__ = "participantes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=nuevo_id)
    codigo: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=False)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    edad: Mapped[int] = mapped_column(Integer, nullable=False)
    curso: Mapped[str] = mapped_column(String(50), default="", nullable=False)
    fecha_registro: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=ahora_utc, nullable=False
    )
    observaciones: Mapped[str] = mapped_column(Text, default="", nullable=False)

    evaluaciones: Mapped[list["Evaluacion"]] = relationship(
        back_populates="participante",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class Evaluacion(Base):
    __tablename__ = "evaluaciones"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=nuevo_id)
    codigo: Mapped[str] = mapped_column(String(30), unique=True, index=True, nullable=False)
    participante_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey(f"{SCHEMA}.participantes.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    tipo: Mapped[str] = mapped_column(String(10), index=True, nullable=False)
    fecha: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=ahora_utc, index=True, nullable=False
    )
    duracion_seg: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estado: Mapped[str] = mapped_column(String(20), default="completada", nullable=False)
    es_demostracion: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    tarea: Mapped[str] = mapped_column(String(150), nullable=False)
    origen_audio: Mapped[str] = mapped_column(String(20), default="grabacion", nullable=False)
    resultado: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    # Referencia al archivo almacenado en MongoDB GridFS.
    audio_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    audio_nombre: Mapped[str | None] = mapped_column(String(255), nullable=True)

    participante: Mapped[Participante] = relationship(back_populates="evaluaciones")


class Configuracion(Base):
    __tablename__ = "configuracion"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    institucion: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    profesional: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    correo: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    idioma: Mapped[str] = mapped_column(String(10), default="es-CL", nullable=False)
    umbral_alerta: Mapped[str] = mapped_column(String(20), default="leve", nullable=False)
    notificaciones: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    mostrar_confianza: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    modo_demostracion: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
