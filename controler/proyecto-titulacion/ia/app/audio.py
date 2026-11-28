"""Decodificación y extracción real de características acústicas.

No genera valores clínicos ni diagnósticos: solo describen la señal de audio.
"""

from __future__ import annotations

import io
import shutil
import subprocess
from dataclasses import dataclass

import librosa
import numpy as np
import soundfile as sf

from .config import Settings


class ErrorDecodificacion(RuntimeError):
    pass


@dataclass
class AudioCargado:
    y: np.ndarray
    sample_rate: int
    duracion_seg: float
    canales: int
    metodo: str


def _decodificar_con_ffmpeg(contenido: bytes, sample_rate: int) -> tuple[np.ndarray, int]:
    ejecutable = None
    try:
        import imageio_ffmpeg

        ejecutable = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        ejecutable = shutil.which("ffmpeg")

    if not ejecutable:
        raise ErrorDecodificacion(
            "No se pudo decodificar el audio. Instala imageio-ffmpeg o ffmpeg en el sistema."
        )

    resultado = subprocess.run(
        [
            ejecutable,
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            "pipe:0",
            "-ac",
            "1",
            "-ar",
            str(sample_rate),
            "-f",
            "f32le",
            "pipe:1",
        ],
        input=contenido,
        capture_output=True,
        check=False,
    )
    if resultado.returncode != 0 or not resultado.stdout:
        detalle = resultado.stderr.decode("utf-8", errors="replace").strip()[-300:]
        raise ErrorDecodificacion(f"ffmpeg no pudo decodificar el audio: {detalle}")

    return np.frombuffer(resultado.stdout, dtype="<f4").copy(), sample_rate


def cargar_audio(contenido: bytes, settings: Settings) -> AudioCargado:
    """Decodifica cualquier formato soportado por soundfile o por ffmpeg."""
    if not contenido:
        raise ErrorDecodificacion("El archivo de audio está vacío.")

    try:
        datos, sample_rate = sf.read(
            io.BytesIO(contenido), dtype="float32", always_2d=True
        )
        canales = int(datos.shape[1])
        y = np.mean(datos, axis=1) if canales > 1 else datos[:, 0]
        metodo = "soundfile"
    except Exception:
        y, sample_rate = _decodificar_con_ffmpeg(contenido, settings.sample_rate)
        canales = 1
        metodo = "ffmpeg"

    if sample_rate != settings.sample_rate:
        y = librosa.resample(
            y, orig_sr=sample_rate, target_sr=settings.sample_rate
        )
        sample_rate = settings.sample_rate

    y = np.asarray(y, dtype=np.float32)
    if y.size == 0:
        raise ErrorDecodificacion("El audio decodificado no contiene muestras.")

    return AudioCargado(
        y=y,
        sample_rate=sample_rate,
        duracion_seg=round(float(len(y) / sample_rate), 3),
        canales=canales,
        metodo=metodo,
    )


def _redondear(valor: float, decimales: int = 6) -> float:
    return round(float(valor), decimales)


def _pausas(y: np.ndarray, sample_rate: int, settings: Settings) -> dict[str, object]:
    hop = 512
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
    db = 20 * np.log10(rms + 1e-10)
    silencio = db < settings.pausa_umbral_db

    segundos_por_frame = hop / sample_rate
    duracion_actual = 0.0
    cantidad = 0
    total = 0.0
    maxima = 0.0

    for es_silencio in silencio:
        if es_silencio:
            duracion_actual += segundos_por_frame
            continue
        if duracion_actual >= settings.pausa_min_seg:
            cantidad += 1
            total += duracion_actual
            maxima = max(maxima, duracion_actual)
        duracion_actual = 0.0

    if duracion_actual >= settings.pausa_min_seg:
        cantidad += 1
        total += duracion_actual
        maxima = max(maxima, duracion_actual)

    return {
        "cantidad": cantidad,
        "duracion_total_seg": _redondear(total, 3),
        "duracion_maxima_seg": _redondear(maxima, 3),
        "umbral_db": settings.pausa_umbral_db,
        "minimo_seg": settings.pausa_min_seg,
    }


def extraer_caracteristicas(audio: AudioCargado, settings: Settings) -> dict[str, object]:
    """Calcula descriptores acústicos numéricos reales de la muestra."""
    y = audio.y
    sr = audio.sample_rate

    mfcc = librosa.feature.mfcc(
        y=y, sr=sr, n_mfcc=settings.mfcc_n, n_fft=2048, hop_length=512
    )
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
    centroide = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=512)[0]
    cruces = librosa.feature.zero_crossing_rate(y, frame_length=2048, hop_length=512)[0]

    return {
        "mfcc": {
            "n_coeficientes": int(mfcc.shape[0]),
            "media": [_redondear(v) for v in mfcc.mean(axis=1)],
            "desviacion": [_redondear(v) for v in mfcc.std(axis=1)],
        },
        "pausas": _pausas(y, sr, settings),
        "energia": {
            "media_rms": _redondear(rms.mean()),
            "desviacion_rms": _redondear(rms.std()),
        },
        "espectro": {
            "centroide_medio_hz": _redondear(centroide.mean(), 2),
            "tasa_cruces_cero": _redondear(cruces.mean()),
        },
    }
