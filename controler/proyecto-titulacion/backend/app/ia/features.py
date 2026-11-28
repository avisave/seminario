"""Construcción del vector de características para SVM y Random Forest.

Los nombres de columnas son el contrato entre entrenamiento e inferencia.
No se inventan valores: los campos desconocidos quedan en None y el pipeline
de entrenamiento los imputa con la mediana observada en el dataset.
"""

from __future__ import annotations

from typing import Any


def vectorizar(
    caracteristicas: dict[str, Any],
    duration_seg: float | None,
    total_palabras: int | None,
    embedding: list[float] | None = None,
) -> dict[str, Any]:
    mfcc = caracteristicas.get("mfcc") or {}
    energia = caracteristicas.get("energia") or {}
    espectro = caracteristicas.get("espectro") or {}
    pausas = caracteristicas.get("pausas") or {}

    media = list(mfcc.get("media") or [])
    desviacion = list(mfcc.get("desviacion") or [])
    nombres: list[str] = []
    valores: list[float | None] = []

    for indice, valor in enumerate(media):
        nombres.append(f"mfcc_media_{indice + 1}")
        valores.append(float(valor))
    for indice, valor in enumerate(desviacion):
        nombres.append(f"mfcc_desviacion_{indice + 1}")
        valores.append(float(valor))

    fijos = (
        ("energia_media_rms", energia.get("media_rms")),
        ("energia_desviacion_rms", energia.get("desviacion_rms")),
        ("centroide_medio_hz", espectro.get("centroide_medio_hz")),
        ("tasa_cruces_cero", espectro.get("tasa_cruces_cero")),
        ("pausas_cantidad", pausas.get("cantidad")),
        ("pausas_duracion_total_seg", pausas.get("duracion_total_seg")),
        ("pausas_duracion_maxima_seg", pausas.get("duracion_maxima_seg")),
        ("duracion_seg", duration_seg),
        ("total_palabras", total_palabras),
    )
    for nombre, valor in fijos:
        nombres.append(nombre)
        valores.append(None if valor is None else float(valor))

    if embedding:
        for indice, valor in enumerate(embedding):
            nombres.append(f"wav2vec_media_{indice + 1}")
            valores.append(float(valor))

    return {"nombres": nombres, "valores": valores}
