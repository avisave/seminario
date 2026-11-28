from collections.abc import Generator

from sqlalchemy import MetaData, create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import settings

SCHEMA = settings.db_schema

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    future=True,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False, class_=Session)


class Base(DeclarativeBase):
    metadata = MetaData(schema=SCHEMA)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def crear_esquema() -> None:
    """Crea el esquema configurado si todavía no existe."""
    with engine.begin() as conexion:
        conexion.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{SCHEMA}"'))


def crear_tablas() -> None:
    crear_esquema()
    Base.metadata.create_all(bind=engine)
