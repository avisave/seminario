# Integración de IA en el backend existente

Esta carpeta **se suma** al backend; no reemplaza `analysis.py`, `/api/analisis/*`
ni ninguna tabla. Las rutas nuevas viven bajo `/v1`.

## Flujo

1. El frontend sube el audio a `POST /api/audios` (GridFS, bucket `audios`).
2. El frontend llama `POST /v1/analisis` con `audioId`, `totalPalabras` y
   opcionalmente `textoObjetivo` (el texto que debía leerse).
3. El backend valida participante y audio, descarga el binario de GridFS y
   llama por HTTP al microservicio de IA (`ia:8001`).
4. El microservicio devuelve características acústicas reales y, si los pesos
   están disponibles, embeddings/transcripción de wav2vec 2.0.
5. El backend aplica SVM y Random Forest cargados desde `app/ia/modelos/`.
6. El resultado se devuelve con la forma `{ habla, lectura, ia }` y se guarda
   en `clinico.evaluaciones.resultado` (JSONB) mediante `POST /api/evaluaciones`.

## Rutas nuevas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/v1/estado` | Modo, conexión con el microservicio y estado de los clasificadores |
| GET | `/v1/models` | Modelos remotos (wav2vec) y locales (SVM, Random Forest) |
| POST | `/v1/analisis` | Análisis con IA sobre un `audioId` existente |

Si el microservicio no responde, `/v1/analisis` devuelve **503** con un mensaje
explicativo. Nunca cae silenciosamente a datos simulados: `/api/analisis/*`
sigue siendo el modo demostración original.

## Entrenamiento

```powershell
# Con dataset real etiquetado por participante (JSONL):
python -m app.ia.entrenar --datos datos.jsonl --salida app/ia/modelos

# Solo para probar la tubería técnica (datos FICTICIOS marcados como sintéticos):
python -m app.ia.entrenar --sintetico --n 90 --salida app/ia/modelos
```

Formato de cada línea del JSONL:

```json
{
  "participante_id": "p-001",
  "etiqueta": "leve",
  "caracteristicas": { "mfcc": { "media": [], "desviacion": [] }, "energia": {}, "espectro": {}, "pausas": {} },
  "duracion_seg": 14.2,
  "total_palabras": 52,
  "embedding": null
}
```

La división usa `GroupShuffleSplit` agrupado por participante. `metricas.json`
contiene accuracy, precision, recall, F1, AUC-ROC y matriz de confusión
calculados sobre la partición de prueba. Si no hay modelo entrenado, las
predicciones y métricas de la respuesta son `null`.

## Base de datos

No se requiere migración: los metadatos de IA se guardan dentro del JSONB ya
existente (`resultado.ia`). El audio sigue en MongoDB/GridFS y referenciado por
`audio_id`. No se eliminan ni sobrescriben registros anteriores.

## Advertencia

Los resultados son experimentales y no constituyen un diagnóstico médico.
El campo `resultado.ia.fuente` distingue `audio_real` del modo `simulado` del
endpoint antiguo; `resultado.ia.entrenamiento.fuente` indica `sintetico` o
`dataset_local`.
