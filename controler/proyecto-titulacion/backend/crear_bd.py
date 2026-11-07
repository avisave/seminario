"""Crea el esquema y las tablas de la base configurada en el archivo .env."""

from app import models  # noqa: F401 — registra los modelos en el metadata de SQLAlchemy.
from app.config import settings
from app.database import crear_tablas, engine


def main() -> None:
    with engine.connect() as conexion:
        conexion.exec_driver_sql("SELECT 1")

    crear_tablas()
    print(f"Base de datos disponible; esquema '{settings.db_schema}' y tablas creados/verificados.")


if __name__ == "__main__":
    main()
