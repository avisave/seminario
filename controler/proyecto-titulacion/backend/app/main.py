from datetime import datetime, timezone
from uuid import uuid4

from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic.alias_generators import to_snake
from sqlalchemy import text
from sqlalchemy.orm import Session

from .analysis import generar_resultado
from .config import settings
from .database import crear_tablas, get_db
from .models import Configuracion, Evaluacion, Participante
from .mongo import ping_mongo
from .schemas import (
    AnalisisCreate,
    AnalisisOut,
    ConfiguracionOut,
    ConfiguracionUpdate,
    ConteoOut,
    DatosDemoCreate,
    EstadoOut,
    EvaluacionCreate,
    EvaluacionOut,
    ParticipanteCreate,
    ParticipanteOut,
    ParticipanteUpdate,
)

app = FastAPI(
    title=settings.app_name,
    description="API para gestión de participantes y evaluaciones de demostración.",
    version=settings.app_version,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def iniciar_base_datos() -> None:
    crear_tablas()


def nuevo_codigo(db: Session, modelo: type, campo: str, prefijo: str) -> str:
    codigos = db.query(getattr(modelo, campo)).all()
    numeros = [
        int(codigo[0][len(prefijo) :])
        for codigo in codigos
        if codigo[0].startswith(prefijo) and codigo[0][len(prefijo) :].isdigit()
    ]
    return f"{prefijo}{max(numeros, default=0) + 1:03d}"


def nuevo_codigo_evaluacion(db: Session) -> str:
    prefijo = f"EVL-{datetime.now(timezone.utc).year}-"
    codigos = db.query(Evaluacion.codigo).all()
    numeros = [
        int(codigo[0][len(prefijo) :])
        for codigo in codigos
        if codigo[0].startswith(prefijo) and codigo[0][len(prefijo) :].isdigit()
    ]
    return f"{prefijo}{max(numeros, default=0) + 1:03d}"


def obtener_configuracion(db: Session) -> Configuracion:
    configuracion = db.get(Configuracion, 1)
    if configuracion is None:
        configuracion = Configuracion(id=1)
        db.add(configuracion)
        db.commit()
        db.refresh(configuracion)
    return configuracion


@app.get("/")
def inicio() -> dict[str, str]:
    return {"mensaje": "Backend funcionando correctamente"}


@app.get("/estado", response_model=EstadoOut)
def estado(db: Session = Depends(get_db)) -> EstadoOut:
    try:
        db.execute(text("SELECT 1"))
        base_datos_estado = "conectada"
    except Exception:
        base_datos_estado = "desconectada"
    mongodb_estado = "conectada" if ping_mongo() else "desconectada"
    return EstadoOut(
        estado="Activo" if base_datos_estado == "conectada" else "Degradado",
        base_datos="PostgreSQL",
        base_datos_estado=base_datos_estado,
        mongodb=settings.mongo_db,
        mongodb_estado=mongodb_estado,
        analisis="simulado",
        version=settings.app_version,
    )


@app.get("/api/conteos", response_model=ConteoOut)
def conteos(db: Session = Depends(get_db)) -> ConteoOut:
    return ConteoOut(
        participantes=db.query(Participante).count(),
        evaluaciones=db.query(Evaluacion).count(),
        audios=0,
    )


@app.get("/api/participantes", response_model=list[ParticipanteOut])
def listar_participantes(db: Session = Depends(get_db)) -> list[Participante]:
    return db.query(Participante).order_by(Participante.fecha_registro.desc()).all()


@app.post(
    "/api/participantes",
    response_model=ParticipanteOut,
    status_code=status.HTTP_201_CREATED,
)
def crear_participante(
    datos: ParticipanteCreate, db: Session = Depends(get_db)
) -> Participante:
    participante = Participante(
        id=str(uuid4()),
        codigo=nuevo_codigo(db, Participante, "codigo", "PAR-"),
        **datos.model_dump(),
    )
    db.add(participante)
    db.commit()
    db.refresh(participante)
    return participante


@app.put("/api/participantes/{participante_id}", response_model=ParticipanteOut)
def actualizar_participante(
    participante_id: str,
    datos: ParticipanteUpdate,
    db: Session = Depends(get_db),
) -> Participante:
    participante = db.get(Participante, participante_id)
    if participante is None:
        raise HTTPException(status_code=404, detail="Participante no encontrado.")
    for campo, valor in datos.model_dump().items():
        setattr(participante, campo, valor)
    db.commit()
    db.refresh(participante)
    return participante


@app.delete("/api/participantes/{participante_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_participante(participante_id: str, db: Session = Depends(get_db)) -> Response:
    participante = db.get(Participante, participante_id)
    if participante is None:
        raise HTTPException(status_code=404, detail="Participante no encontrado.")
    db.delete(participante)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/evaluaciones", response_model=list[EvaluacionOut])
def listar_evaluaciones(db: Session = Depends(get_db)) -> list[Evaluacion]:
    return db.query(Evaluacion).order_by(Evaluacion.fecha.desc()).all()


@app.post(
    "/api/evaluaciones",
    response_model=EvaluacionOut,
    status_code=status.HTTP_201_CREATED,
)
def crear_evaluacion(datos: EvaluacionCreate, db: Session = Depends(get_db)) -> Evaluacion:
    if db.get(Participante, datos.participante_id) is None:
        raise HTTPException(status_code=404, detail="Participante no encontrado.")
    evaluacion = Evaluacion(
        id=str(uuid4()),
        codigo=nuevo_codigo_evaluacion(db),
        **datos.model_dump(),
    )
    db.add(evaluacion)
    db.commit()
    db.refresh(evaluacion)
    return evaluacion


@app.get("/api/configuracion", response_model=ConfiguracionOut)
def leer_configuracion(db: Session = Depends(get_db)) -> Configuracion:
    return obtener_configuracion(db)


@app.put("/api/configuracion", response_model=ConfiguracionOut)
def guardar_configuracion(
    datos: ConfiguracionUpdate, db: Session = Depends(get_db)
) -> Configuracion:
    configuracion = obtener_configuracion(db)
    for campo, valor in datos.model_dump(exclude_unset=True).items():
        if valor is not None:
            setattr(configuracion, campo, valor)
    db.commit()
    db.refresh(configuracion)
    return configuracion


@app.post("/api/analisis/{tipo}", response_model=AnalisisOut)
def analizar_muestra(
    tipo: str, datos: AnalisisCreate, db: Session = Depends(get_db)
) -> AnalisisOut:
    if tipo not in {"habla", "lectura"}:
        raise HTTPException(status_code=422, detail="Tipo de análisis no soportado.")
    if db.get(Participante, datos.participante_id) is None:
        raise HTTPException(status_code=404, detail="Participante no encontrado.")
    resultado = generar_resultado(
        tipo,
        datos.participante_id,
        datos.tarea,
        duracion_seg=datos.duracion_seg,
        total_palabras=datos.total_palabras,
    )
    return AnalisisOut(
        resultado=resultado,
        tarea=datos.tarea,
        duracion_seg=datos.duracion_seg,
        origen_audio=datos.origen_audio,
        fecha=datetime.now(timezone.utc),
    )


@app.delete("/api/datos", status_code=status.HTTP_204_NO_CONTENT)
def limpiar_datos(db: Session = Depends(get_db)) -> Response:
    db.query(Evaluacion).delete(synchronize_session=False)
    db.query(Participante).delete(synchronize_session=False)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.post("/api/datos/restablecer-demo", response_model=ConteoOut)
def restablecer_demo(datos: DatosDemoCreate, db: Session = Depends(get_db)) -> ConteoOut:
    ids = {}
    try:
        db.query(Evaluacion).delete(synchronize_session=False)
        db.query(Participante).delete(synchronize_session=False)

        for item in datos.participantes:
            original_id = str(item.get("id", ""))
            participante_datos = ParticipanteCreate.model_validate(item)
            participante = Participante(
                id=str(uuid4()),
                codigo=item.get("codigo")
                or nuevo_codigo(db, Participante, "codigo", "PAR-"),
                **participante_datos.model_dump(),
            )
            db.add(participante)
            db.flush()
            if original_id:
                ids[original_id] = participante.id

        for item in datos.evaluaciones:
            evaluacion_datos = dict(item)
            participante_id = ids.get(
                str(evaluacion_datos.get("participanteId", "")),
                evaluacion_datos.get("participanteId"),
            )
            evaluacion_datos["participanteId"] = participante_id
            evaluacion_datos.setdefault("esDemostracion", True)
            evaluacion_datos.setdefault("origenAudio", "grabacion")
            evaluacion = EvaluacionCreate.model_validate(evaluacion_datos)
            db.add(
                Evaluacion(
                    id=str(uuid4()),
                    codigo=item.get("codigo") or nuevo_codigo_evaluacion(db),
                    **evaluacion.model_dump(),
                )
            )
            db.flush()

        configuracion = db.get(Configuracion, 1)
        if configuracion is None:
            configuracion = Configuracion(id=1)
            db.add(configuracion)
        configuracion_datos = {to_snake(campo): valor for campo, valor in datos.configuracion.items()}
        for campo, valor in configuracion_datos.items():
            if hasattr(configuracion, campo) and campo != "id":
                setattr(configuracion, campo, valor)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return ConteoOut(
        participantes=len(datos.participantes),
        evaluaciones=len(datos.evaluaciones),
        audios=0,
    )
