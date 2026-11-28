"""Integración opcional de wav2vec 2.0 (carga perezosa, sin descargas implícitas).

Si las dependencias o los pesos no están disponibles, el módulo lo informa
explícitamente; nunca sustituye la inferencia por valores inventados.
"""

from __future__ import annotations

import re
from difflib import SequenceMatcher
from typing import Any

import numpy as np

from .config import Settings

MAX_SEGUNDOS_INFERENCIA = 60


def normalizar_texto(texto: str) -> list[str]:
    limpio = re.sub(r"[^\w\s]", " ", texto.lower(), flags=re.UNICODE)
    return [palabra for palabra in limpio.split() if palabra]


def estimar_alineacion(texto_objetivo: str | None, transcripcion: str | None) -> dict[str, Any] | None:
    """Compara palabras esperadas vs. reconocidas (estimación técnica, no clínica)."""
    if not texto_objetivo or not transcripcion:
        return None

    esperadas = normalizar_texto(texto_objetivo)
    reconocidas = normalizar_texto(transcripcion)
    if not esperadas and not reconocidas:
        return None

    coincidencias = 0
    omisiones = 0
    sustituciones = 0
    inserciones = 0
    for etiqueta, i1, i2, j1, j2 in SequenceMatcher(
        None, esperadas, reconocidas, autojunk=False
    ).get_opcodes():
        if etiqueta == "equal":
            coincidencias += i2 - i1
        elif etiqueta == "delete":
            omisiones += i2 - i1
        elif etiqueta == "insert":
            inserciones += j2 - j1
        else:
            sustituciones += max(i2 - i1, j2 - j1)

    return {
        "palabras_esperadas": len(esperadas),
        "palabras_reconocidas": len(reconocidas),
        "coincidencias": coincidencias,
        "omisiones_estimadas": omisiones,
        "sustituciones_estimadas": sustituciones,
        "inserciones_estimadas": inserciones,
    }


class Wav2Vec2Servicio:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._processor: Any = None
        self._modelo: Any = None
        self._torch: Any = None
        self._cargado = False

    def estado(self) -> dict[str, Any]:
        try:
            import torch  # noqa: F401
            import transformers  # noqa: F401
        except ImportError as exc:
            return {
                "estado": "no_disponible",
                "detalle": f"Dependencias no instaladas: {exc}.",
                "modelo": self.settings.modelo,
                "cargado": False,
            }

        if not self.settings.auto_descargar:
            try:
                from huggingface_hub import try_to_load_from_cache

                en_cache = try_to_load_from_cache(self.settings.modelo, "config.json")
                if not en_cache:
                    return {
                        "estado": "no_disponible",
                        "detalle": (
                            "Los pesos no están en la caché local. Ejecuta "
                            "ia/scripts/descargar_modelo.py o activa IA_AUTO_DESCARGAR=true."
                        ),
                        "modelo": self.settings.modelo,
                        "cargado": False,
                    }
            except Exception:
                pass

        return {
            "estado": "disponible",
            "detalle": "Modelo listo para cargarse bajo demanda.",
            "modelo": self.settings.modelo,
            "cargado": self._cargado,
        }

    def cargar(self) -> None:
        if self._cargado:
            return

        import torch
        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

        local_files_only = not self.settings.auto_descargar
        self._processor = Wav2Vec2Processor.from_pretrained(
            self.settings.modelo, local_files_only=local_files_only
        )
        self._modelo = Wav2Vec2ForCTC.from_pretrained(
            self.settings.modelo, local_files_only=local_files_only
        )
        self._modelo.eval()
        self._torch = torch
        self._cargado = True

    def inferir(
        self, y: np.ndarray, sample_rate: int, texto_objetivo: str | None = None
    ) -> dict[str, Any]:
        disponibilidad = self.estado()
        resultado: dict[str, Any] = {
            "estado": disponibilidad["estado"],
            "modelo": disponibilidad["modelo"],
            "detalle": disponibilidad["detalle"],
            "embedding": None,
            "transcripcion": None,
            "alineacion_estimada": None,
            "advertencias": [],
        }
        if disponibilidad["estado"] != "disponible":
            return resultado

        try:
            self.cargar()
        except Exception as exc:
            return {
                **resultado,
                "estado": "no_disponible",
                "detalle": f"No se pudo cargar wav2vec 2.0: {exc}",
            }

        recortado = False
        if len(y) > sample_rate * MAX_SEGUNDOS_INFERENCIA:
            y = y[: sample_rate * MAX_SEGUNDOS_INFERENCIA]
            recortado = True
            resultado["advertencias"].append(
                f"La inferencia se limitó a los primeros {MAX_SEGUNDOS_INFERENCIA} segundos."
            )

        try:
            with self._torch.no_grad():
                entradas = self._processor(
                    y, sampling_rate=sample_rate, return_tensors="pt", padding=True
                )
                valores = {
                    clave: valor
                    for clave, valor in entradas.items()
                    if clave in {"input_values", "attention_mask"}
                }
                salida = self._modelo(**valores, output_hidden_states=True)
                capas = getattr(salida, "hidden_states", None)
                if capas:
                    vector = capas[-1][0].mean(dim=0).cpu().numpy().astype(np.float32)
                    resultado["embedding"] = {
                        "dimension": int(vector.size),
                        "media": [round(float(v), 6) for v in vector],
                        "norma": round(float(np.linalg.norm(vector)), 6),
                    }
                else:
                    resultado["advertencias"].append(
                        "El modelo no expuso estados ocultos; solo se devolvió transcripción."
                    )

                prediccion = self._torch.argmax(salida.logits, dim=-1)
                transcripcion = self._processor.decode(
                    prediccion[0], skip_special_tokens=True
                )
                resultado["transcripcion"] = transcripcion
                resultado["alineacion_estimada"] = estimar_alineacion(
                    texto_objetivo, transcripcion
                )
        except Exception as exc:
            return {
                **resultado,
                "estado": "error",
                "detalle": f"Falló la inferencia con wav2vec 2.0: {exc}",
            }

        resultado["detalle"] = "Inferencia realizada con wav2vec 2.0."
        resultado["cargado"] = True
        return resultado
