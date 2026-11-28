"""Entrenamiento experimental de SVM y Random Forest.

Los datos DEBEN etiquetarse con participante para dividir por grupo y evitar
fuga de información. No se inventan métricas: se calculan sobre la partición
de prueba. Si no hay dataset real, se puede generar un conjunto sintético
explícitamente marcado con --sintetico.

Uso:
    python -m app.ia.entrenar --datos muestra.jsonl
    python -m app.ia.entrenar --sintetico --n 90
"""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    precision_recall_fscore_support,
    roc_auc_score,
)
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from .features import vectorizar

SEMILLA = 42
CLASES = ("adecuado", "leve", "revisar")
N_MFCC = 13


def _leer_registros(ruta: Path) -> list[dict[str, Any]]:
    registros: list[dict[str, Any]] = []
    with ruta.open("r", encoding="utf-8") as archivo:
        for numero, linea in enumerate(archivo, start=1):
            if not linea.strip():
                continue
            try:
                registros.append(json.loads(linea))
            except json.JSONDecodeError as exc:
                raise ValueError(f"JSON inválido en la línea {numero}: {exc}") from exc
    return registros


def _validar(registros: list[dict[str, Any]]) -> None:
    if len(registros) < 10:
        raise ValueError("Se necesitan al menos 10 registros para entrenar.")
    for indice, registro in enumerate(registros):
        if not any(clave in registro for clave in ("participante_id", "participanteId")):
            raise ValueError(f"Registro {indice}: falta 'participante_id'.")
        for clave in ("etiqueta", "caracteristicas"):
            if clave not in registro:
                raise ValueError(f"Registro {indice}: falta la clave '{clave}'.")


def generar_sinteticos(cantidad: int) -> list[dict[str, Any]]:
    """Conjunto FICTICIO para probar la tubería técnica; nunca es dato clínico."""
    rng = np.random.default_rng(SEMILLA)
    participantes = max(8, math.ceil(cantidad / 8))
    registros: list[dict[str, Any]] = []

    for indice in range(cantidad):
        etiqueta = CLASES[indice % len(CLASES)]
        desplazamiento = {"adecuado": 0.0, "leve": 1.1, "revisar": 2.3}[etiqueta]
        mfcc_media = (rng.normal(0, 2, N_MFCC) + desplazamiento).round(4).tolist()
        mfcc_desviacion = (rng.normal(3, 0.6, N_MFCC) + desplazamiento * 0.2).round(4).tolist()
        pausas = max(0, int(rng.poisson(1 + desplazamiento)))
        registros.append(
            {
                "participante_id": f"sintetico-{indice % participantes:03d}",
                "etiqueta": etiqueta,
                "es_sintetico": True,
                "caracteristicas": {
                    "mfcc": {
                        "n_coeficientes": N_MFCC,
                        "media": mfcc_media,
                        "desviacion": mfcc_desviacion,
                    },
                    "energia": {
                        "media_rms": round(float(rng.normal(0.05, 0.01)), 6),
                        "desviacion_rms": round(float(rng.normal(0.02, 0.005)), 6),
                    },
                    "espectro": {
                        "centroide_medio_hz": round(float(rng.normal(1800, 300)), 2),
                        "tasa_cruces_cero": round(float(rng.normal(0.08, 0.02)), 6),
                    },
                    "pausas": {
                        "cantidad": pausas,
                        "duracion_total_seg": round(pausas * 0.4, 3),
                        "duracion_maxima_seg": round(pausas * 0.3, 3),
                        "umbral_db": -35.0,
                        "minimo_seg": 0.25,
                    },
                },
                "duracion_seg": round(float(rng.normal(14, 3)), 2),
                "total_palabras": int(rng.integers(45, 110)),
                "embedding": None,
            }
        )
    return registros


def _matriz_X(registros: list[dict[str, Any]]) -> tuple[list[str], np.ndarray]:
    vectores = [
        vectorizar(
            registro["caracteristicas"],
            registro.get("duracion_seg") or registro.get("duracionSeg"),
            registro.get("total_palabras") or registro.get("totalPalabras"),
            registro.get("embedding"),
        )
        for registro in registros
    ]
    nombres = vectores[0]["nombres"]
    if any(vector["nombres"] != nombres for vector in vectores):
        raise ValueError("Los registros no tienen las mismas características.")
    valores = [
        [np.nan if valor is None else float(valor) for valor in vector["valores"]]
        for vector in vectores
    ]
    return nombres, np.asarray(valores, dtype=float)


def _pipeline(modelo: Any) -> Pipeline:
    return Pipeline(
        [
            ("imputer", SimpleImputer(strategy="median")),
            ("escalado", StandardScaler()),
            ("modelo", modelo),
        ]
    )


def _metricas(y_real: np.ndarray, y_pred: np.ndarray, probabilidades: np.ndarray | None) -> dict[str, Any]:
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_real, y_pred, average="weighted", zero_division=0
    )
    etiquetas = sorted(set(y_real) | set(y_pred))
    auc = None
    if probabilidades is not None:
        try:
            if len(etiquetas) == 2:
                indice_positivo = sorted(set(y_real)).index(etiquetas[1])
                auc = float(roc_auc_score(y_real, probabilidades[:, indice_positivo]))
            else:
                auc = float(
                    roc_auc_score(
                        y_real,
                        probabilidades,
                        multi_class="ovr",
                        average="weighted",
                        labels=etiquetas,
                    )
                )
        except Exception:
            auc = None
    return {
        "accuracy": round(float(accuracy_score(y_real, y_pred)), 6),
        "precision": round(float(precision), 6),
        "recall": round(float(recall), 6),
        "f1": round(float(f1), 6),
        "auc": None if auc is None else round(auc, 6),
        "matriz_confusion": confusion_matrix(y_real, y_pred, labels=etiquetas).tolist(),
        "etiquetas": [str(e) for e in etiquetas],
    }


def entrenar(
    registros: list[dict[str, Any]], salida: Path, fuente: str, nombre_dataset: str
) -> dict[str, Any]:
    _validar(registros)
    nombres, X = _matriz_X(registros)
    y = np.asarray([str(registro["etiqueta"]) for registro in registros])
    grupos = np.asarray(
        [
            str(registro.get("participante_id") or registro.get("participanteId"))
            for registro in registros
        ]
    )

    if len(set(y)) < 2:
        raise ValueError("Se necesitan al menos dos clases para entrenar.")
    if len(set(grupos)) < 2:
        raise ValueError("Se necesitan al menos dos participantes para dividir por grupo.")

    mejor = None
    for semilla in range(SEMILLA, SEMILLA + 40):
        divisor = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=semilla)
        entrenamiento, prueba = next(divisor.split(X, y, grupos))
        if set(y[entrenamiento]) == set(y[prueba]):
            mejor = (entrenamiento, prueba, semilla)
            break
    if mejor is None:
        mejor = (entrenamiento, prueba, SEMILLA)

    entrenamiento, prueba, semilla_usada = mejor
    modelos = {
        "SVM": _pipeline(
            CalibratedClassifierCV(
                estimator=SVC(class_weight="balanced", random_state=SEMILLA),
                ensemble=False,
                cv=3,
            )
        ),
        "Random Forest": _pipeline(
            RandomForestClassifier(
                n_estimators=200, class_weight="balanced", random_state=SEMILLA
            )
        ),
    }

    resultados: dict[str, Any] = {}
    for nombre, pipeline in modelos.items():
        pipeline.fit(X[entrenamiento], y[entrenamiento])
        prediccion = pipeline.predict(X[prueba])
        probabilidades = (
            pipeline.predict_proba(X[prueba]) if hasattr(pipeline, "predict_proba") else None
        )
        resultados[nombre] = _metricas(y[prueba], prediccion, probabilidades)

    salida.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "modelos": modelos,
            "nombres": nombres,
            "fuente": fuente,
            "creado_en": datetime.now(timezone.utc).isoformat(),
        },
        salida / "clasificadores.joblib",
    )
    metricas = {
        "fuente": fuente,
        "dataset": nombre_dataset,
        "division": {
            "metodo": "GroupShuffleSplit",
            "test_size": 0.2,
            "semilla": semilla_usada,
            "participantes": int(len(set(grupos))),
            "registros_entrenamiento": int(len(entrenamiento)),
            "registros_prueba": int(len(prueba)),
        },
        "nombres_caracteristicas": nombres,
        "modelos": resultados,
    }
    (salida / "metricas.json").write_text(
        json.dumps(metricas, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return metricas


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, help="JSONL etiquetado por participante.")
    parser.add_argument("--sintetico", action="store_true", help="Genera datos FICTICIOS.")
    parser.add_argument("--n", type=int, default=90, help="Registros sintéticos.")
    parser.add_argument(
        "--salida",
        type=Path,
        default=Path(__file__).resolve().parent / "modelos",
    )
    parser.add_argument("--forzar", action="store_true", help="Sobrescribe un bundle previo.")
    args = parser.parse_args()

    if args.salida.exists() and (args.salida / "clasificadores.joblib").exists() and not args.forzar:
        raise SystemExit(
            f"Ya existe un modelo en {args.salida}. Usa --forzar solo si quieres reemplazarlo."
        )

    if args.sintetico:
        registros = generar_sinteticos(args.n)
        fuente = "sintetico"
        nombre_dataset = "sintetico-generado-localmente"
    elif args.datos:
        registros = _leer_registros(args.datos)
        fuente = "dataset_local"
        nombre_dataset = str(args.datos)
    else:
        raise SystemExit("Indica --datos ruta.jsonl o --sintetico.")

    metricas = entrenar(registros, args.salida, fuente, nombre_dataset)
    print(json.dumps(metricas, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
