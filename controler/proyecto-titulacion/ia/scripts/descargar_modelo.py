"""Descarga anticipada de los pesos de wav2vec 2.0.

Uso (desde la carpeta ia/):
    ..\\backend\\venv\\Scripts\\python.exe scripts\\descargar_modelo.py

La descarga es EXPLÍCITA: el servicio no baja pesos durante una solicitud
salvo que se configure IA_AUTO_DESCARGAR=true.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.config import settings  # noqa: E402


def main() -> None:
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

    Wav2Vec2Processor.from_pretrained(settings.modelo)
    modelo = Wav2Vec2ForCTC.from_pretrained(settings.modelo)
    modelo.eval()
    print(f"Modelo descargado y listo: {settings.modelo}")


if __name__ == "__main__":
    main()
