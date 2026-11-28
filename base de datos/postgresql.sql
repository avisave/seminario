-- DDL de PostgreSQL para el backend del sistema.
-- Fuente: backend/app/models.py y backend/app/database.py.
-- Esquema configurado por defecto: clinico.
-- Orden, nombres de índices y llave foránea coinciden con
-- SQLAlchemy Base.metadata.create_all().
-- Nota: los valores por defecto del código (por ejemplo, curso="", estado="completada")
-- se aplican en Python, no como DEFAULT de base de datos.

CREATE SCHEMA IF NOT EXISTS clinico;

CREATE TABLE IF NOT EXISTS clinico.configuracion (
    id                 INTEGER NOT NULL,
    institucion        VARCHAR(120) NOT NULL,
    profesional        VARCHAR(120) NOT NULL,
    correo             VARCHAR(120) NOT NULL,
    idioma             VARCHAR(10) NOT NULL,
    umbral_alerta      VARCHAR(20) NOT NULL,
    notificaciones     BOOLEAN NOT NULL,
    mostrar_confianza  BOOLEAN NOT NULL,
    modo_demostracion  BOOLEAN NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS clinico.participantes (
    id              VARCHAR(36) NOT NULL,
    codigo          VARCHAR(20) NOT NULL,
    nombre          VARCHAR(100) NOT NULL,
    edad            INTEGER NOT NULL,
    curso           VARCHAR(50) NOT NULL,
    fecha_registro  TIMESTAMP WITH TIME ZONE NOT NULL,
    observaciones   TEXT NOT NULL,
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX IF NOT EXISTS ix_clinico_participantes_codigo
    ON clinico.participantes (codigo);

CREATE TABLE IF NOT EXISTS clinico.evaluaciones (
    id               VARCHAR(36) NOT NULL,
    codigo           VARCHAR(30) NOT NULL,
    participante_id  VARCHAR(36) NOT NULL,
    tipo             VARCHAR(10) NOT NULL,
    fecha            TIMESTAMP WITH TIME ZONE NOT NULL,
    duracion_seg     INTEGER NOT NULL,
    estado           VARCHAR(20) NOT NULL,
    es_demostracion  BOOLEAN NOT NULL,
    tarea            VARCHAR(150) NOT NULL,
    origen_audio     VARCHAR(20) NOT NULL,
    resultado        JSONB,
    audio_id         VARCHAR(64),
    audio_nombre     VARCHAR(255),
    PRIMARY KEY (id),
    CONSTRAINT evaluaciones_participante_id_fkey
        FOREIGN KEY (participante_id)
        REFERENCES clinico.participantes (id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_clinico_evaluaciones_participante_id
    ON clinico.evaluaciones (participante_id);

CREATE INDEX IF NOT EXISTS ix_clinico_evaluaciones_fecha
    ON clinico.evaluaciones (fecha);

CREATE UNIQUE INDEX IF NOT EXISTS ix_clinico_evaluaciones_codigo
    ON clinico.evaluaciones (codigo);

CREATE INDEX IF NOT EXISTS ix_clinico_evaluaciones_tipo
    ON clinico.evaluaciones (tipo);

-- La integración de IA no añade tablas: sus metadatos se guardan
-- dentro de clinico.evaluaciones.resultado (JSONB).
