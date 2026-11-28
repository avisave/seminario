"""SVM y Random Forest cargados desde un bundle entrenado con joblib.

Si no existe un modelo entrenado, las predicciones y métricas se devuelven en
null. Nunca se generan cifras de clasificación inventadas.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import joblib

from ..config import settings

NOMBRES_MODELOS = ("SVM", "Random Forest")


class ConjuntoModelos:
    def __init__(self) -> None:
        self.ruta = (
            Path(settings.ia_modelo_dir)
            if settings.ia_modelo_dir
            else Path(__file__).resolve().parent / "modelos"
        )
        self.archivo = self.ruta / "clasificadores.joblib"
        self.bundle: dict[str, Any] | None = None
        self.error: str | None = None
        self._cargar()

    def _cargar(self) -> None:
        if not self.archivo.exists():
            self.error = "No hay un modelo entrenado. Ejecuta app/ia/entrenar.py."
            return
        try:
            cargado = joblib.load(self.archivo)
            if not isinstance(cargado, dict) or "modelos" not in cargado:
                raise ValueError("Formato de bundle no reconocido.")
            self.bundle = cargado
        except Exception as exc:
            self.error = f"No se pudo cargar el bundle de modelos: {exc}"

    def estado(self) -> dict[str, Any]:
        metricas: dict[str, Any] | None = None
        if self.bundle is not None:
            ruta_metricas = self.ruta / "metricas.json"
            if ruta_metricas.exists():
                try:
                    metricas = json.loads(ruta_metricas.read_text(encoding="utf-8"))
                except Exception as exc:
                    metricas = {"error": f"No se pudieron leer las métricas: {exc}"}
        return {
            "entrenado": self.bundle is not None,
            "ruta": str(self.ruta),
            "fuente": (self.bundle or {}).get("fuente"),
            "nombres": list((self.bundle or {}).get("nombres") or []),
            "metricas": metricas,
            "detalle": self.error or "Modelos cargados correctamente.",
        }

    def predecir(self, vector: dict[str, Any]) -> list[dict[str, Any]]:
        base: list[dict[str, Any]] = [
            {
                "nombre": nombre,
                "entrenado": False,
                "prediccion": None,
                "probabilidades": None,
                "metricas": None,
                "matrizConfusion": None,
                "detalle": self.error or "Sin modelo entrenado.",
            }
            for nombre in NOMBRES_MODELOS
        ]
        if self.bundle is None:
            return base

        nombres_entrenados = self.bundle.get("nombres") or []
        if nombres_entrenados != vector["nombres"]:
            detalle = (
                "El vector de características no coincide con el usado en el entrenamiento "
                f"({len(nombres_entrenados)} vs {len(vector['nombres'])} columnas)."
            )
            return [{**item, "detalle": detalle} for item in base]

        estado = self.estado()
        metricas_por_modelo = ((estado.get("metricas") or {}).get("modelos") or {})
        fila = [vector["valores"]]
        salidas: list[dict[str, Any]] = []

        for plantilla in base:
            nombre = plantilla["nombre"]
            modelo = self.bundle["modelos"].get(nombre)
            if modelo is None:
                salidas.append(plantilla)
                continue
            try:
                prediccion = modelo.predict(fila)[0]
                probabilidades = None
                if hasattr(modelo, "predict_proba"):
                    probabilidades = [
                        round(float(valor), 6)
                        for valor in modelo.predict_proba(fila)[0]
                    ]
                metricas = metricas_por_modelo.get(nombre)
                salidas.append(
                    {
                        "nombre": nombre,
                        "entrenado": True,
                        "prediccion": str(prediccion),
                        "probabilidades": probabilidades,
                        "clases": [str(c) for c in modelo.classes_],
                        "metricas": metricas,
                        "matrizConfusion": (metricas or {}).get("matriz_confusion"),
                        "detalle": "Predicción del modelo entrenado local.",
                    }
                )
            except Exception as exc:
                salidas.append(
                    {**plantilla, "detalle": f"Falló la predicción con {nombre}: {exc}"}
                )

        return salidas


modelos_locales = ConjuntoModelos()
