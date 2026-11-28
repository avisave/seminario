# DDL de base de datos

Esta carpeta contiene la definición de la estructura usada actualmente por el sistema.

| Archivo | Motor | Contenido |
|---|---|---|
| `postgresql.sql` | PostgreSQL | Esquema `clinico` y tablas `configuracion`, `participantes` y `evaluaciones` |
| `mongodb.js` | MongoDB | Base `seminario_audio`, bucket GridFS `audios`, colecciones e índices |

## Fuentes

Los DDL se derivan de:

- `controler/proyecto-titulacion/backend/app/models.py`
- `controler/proyecto-titulacion/backend/app/database.py`
- `controler/proyecto-titulacion/backend/app/mongo.py`
- `controler/proyecto-titulacion/backend/app/main.py`

## Uso

PostgreSQL:

```powershell
psql -U postgres -d seminario -f "base de datos\postgresql.sql"
```

MongoDB:

```powershell
mongosh "mongodb://localhost:27017/seminario_audio" --file "base de datos\mongodb.js"
```

No incluyen `DROP TABLE`, `DROP DATABASE` ni borrado de datos. La integración de IA no añade tablas: guarda sus metadatos dentro de `clinico.evaluaciones.resultado` (`JSONB`).

## Alcance

Estos DDL describen solo el esquema activo que crea el backend en el arranque:

- PostgreSQL: `crear_tablas()` en `backend/app/database.py`.
- MongoDB: `inicializar_bd_audios()` en `backend/app/mongo.py`.

El script heredado `backend/app/crear_bd.py` define otra base (`evaluacion_habla`) con colecciones `usuarios`, `participantes`, `evaluaciones`, `audios`, `resultados` y `fonemas`. No se ejecuta en el arranque y no corresponde a la configuración actual (`seminario_audio`), por lo que **no se incluye** en estos DDL.
