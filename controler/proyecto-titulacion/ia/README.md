# Servicio de IA para análisis de audio

Microservicio FastAPI **independiente** que se integra con el backend existente
sin reemplazarlo. El navegador **no** habla con él: el backend (`8000`) lo llama
por HTTP desde el servidor (`8001`).

## Arranque

```powershell
cd controler\proyecto-titulacion\ia
..\backend\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Para un entorno propio:

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements-ia.txt
```

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio y de wav2vec 2.0 |
| GET | `/v1/models` | Modelos declarados y disponibilidad real |
| POST | `/v1/inferir` | `multipart/form-data` con `audio`, opcionales `texto_objetivo`, `participante_id`, `incluir_wav2vec` |

## Qué hace y qué no hace

- **Sí:** decodifica el audio (`soundfile`; `ffmpeg` vía `imageio-ffmpeg` para
  `webm/opus`), remuestrea a 16 kHz, calcula MFCC, RMS, centroide, tasa de
  cruces por cero y pausas por umbral de energía.
- **Sí:** si los pesos están disponibles, obtiene embeddings de wav2vec 2.0,
  transcribe con la cabezas CTC y estima coincidencias/omisiones/sustituciones
  comparando con el texto objetivo (`difflib`).
- **No:** no genera diagnósticos, no inventa métricas de clasificación y no
  descarga modelos automáticamente. Si wav2vec 2.0 no está disponible, la
  respuesta lo indica y el campo correspondiente queda en `null`.

## wav2vec 2.0

Modelo por defecto: `facebook/wav2vec2-large-xlsr-53-spanish` (~1,2 GB).
La carga es **perelezosa** y solo se usa si los pesos ya están en la caché de
Hugging Face. Para descargarlos de forma explícita:

```powershell
..\backend\venv\Scripts\python.exe scripts\descargar_modelo.py
```

Otras opciones válidas: `dccuchile/wav2vec2-base-spanish-vozacustica`.

## Configuración (prefijo `IA_`)

Crea `ia/.env` si necesitas cambiar valores; **no** modificar el `.env` del backend.

| Variable | Default | Uso |
|---|---|---|
| `IA_MODELO` | `facebook/wav2vec2-large-xlsr-53-spanish` | Checkpoint a usar |
| `IA_AUTO_DESCARGAR` | `false` | Permitir descarga implícita de pesos |
| `IA_MAX_AUDIO_BYTES` | `26214400` | Límite de audio |
| `IA_SAMPLE_RATE` | `16000` | Frecuencia de remuestreo |
| `IA_MFCC_N` | `13` | Número de coeficientes MFCC |
| `IA_PAUSA_UMBRAL_DB` | `-35.0` | Umbral para contar pausas |
| `IA_PAUSA_MIN_SEG` | `0.25` | Duración mínima de una pausa |
