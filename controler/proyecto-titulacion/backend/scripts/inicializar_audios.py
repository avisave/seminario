r"""Inicializa la base de datos MongoDB dedicada exclusivamente a audios.

Uso:
    .\venv\Scripts\python.exe scripts\inicializar_audios.py
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.mongo import inicializar_bd_audios  # noqa: E402

if __name__ == "__main__":
    print(json.dumps(inicializar_bd_audios(), ensure_ascii=False, indent=2))
