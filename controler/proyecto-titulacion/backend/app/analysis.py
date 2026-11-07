"""Generador de resultados SIMULADOS.

Este módulo replica en el backend la lógica de demostración del frontend.
No utiliza un modelo de inteligencia artificial entrenado y no constituye
un diagnóstico clínico. Todos los resultados se marcan explícitamente como
simulados para que la interfaz y la base de datos conserven esa advertencia.
"""

from datetime import datetime, timezone
from typing import Any

FONEMAS = ["/r/", "/rr/", "/s/", "/l/", "/tr/", "/bl/", "/k/", "/g/"]
ESTADOS_FONEMA = ["Correcto", "Correcto", "Correcto", "Sustitución", "Omisión", "Distorsión"]

OBSERVACION = (
    "Resultado SIMULADO de demostración. No proviene de un modelo de inteligencia artificial "
    "y no constituye un diagnóstico. Úsese solo para validar la interfaz."
)


def semilla(texto: str) -> int:
    valor = 7
    for caracter in str(texto):
        valor = (valor * 31 + ord(caracter)) % 100000
    return valor


def entre(base: int, minimo: int, maximo: int, desplazamiento: int = 0) -> int:
    rango = maximo - minimo + 1
    return minimo + ((base + desplazamiento * 17) % rango)


def generar_resultado_habla(participante_id: str, tarea: str, duracion_seg: int = 0) -> dict[str, Any]:
    base = semilla(f"habla-{participante_id}-{tarea}-{datetime.now(timezone.utc).isoformat()}")
    precision = entre(base, 72, 97)
    omisiones = entre(base, 0, 2, 1)
    sustituciones = entre(base, 0, 3, 2)
    distorsiones = entre(base, 0, 2, 3)
    fonemas_evaluados = 18 + (base % 7)

    fonemas = []
    for indice, fonema in enumerate(FONEMAS[:5]):
        estado = ESTADOS_FONEMA[(base + indice * 3) % len(ESTADOS_FONEMA)]
        fonemas.append(
            {
                "fonema": fonema,
                "estado": estado,
                "ejemplo": (
                    "Producción esperada"
                    if estado == "Correcto"
                    else f"Muestra simulada de {estado.lower()} en {fonema}"
                ),
            }
        )

    nivel = "adecuado" if precision >= 92 else "leve" if precision >= 80 else "revisar"

    return {
        "esDemostracion": True,
        "generadoEn": datetime.now(timezone.utc).isoformat(),
        "nivel": nivel,
        "precision": precision,
        "fonemasEvaluados": fonemas_evaluados,
        "omisiones": omisiones,
        "sustituciones": sustituciones,
        "distorsiones": distorsiones,
        "fonemas": fonemas,
        "observaciones": OBSERVACION,
    }


def generar_resultado_lectura(
    participante_id: str,
    tarea: str,
    duracion_seg: int = 0,
    total_palabras: int | None = None,
) -> dict[str, Any]:
    base = semilla(f"lectura-{participante_id}-{tarea}-{datetime.now(timezone.utc).isoformat()}")
    total = total_palabras or entre(base, 78, 130, 9)
    duracion = max(0, int(duracion_seg or 0))

    if duracion >= 15:
        palabras_por_minuto = min(200, max(20, round((total / duracion) * 60)))
        tiempo_seg = duracion
    else:
        palabras_por_minuto = entre(base, 52, 112)
        tiempo_seg = max(20, round((total / palabras_por_minuto) * 60))

    precision = entre(base, 80, 98, 4)
    omisiones = entre(base, 0, 5, 5)
    sustituciones = entre(base, 0, 4, 6)
    repeticiones = entre(base, 0, 4, 7)

    if precision >= 94 and palabras_por_minuto >= 75:
        nivel = "adecuado"
    elif precision >= 86 and palabras_por_minuto >= 60:
        nivel = "leve"
    else:
        nivel = "revisar"

    return {
        "esDemostracion": True,
        "generadoEn": datetime.now(timezone.utc).isoformat(),
        "nivel": nivel,
        "palabrasPorMinuto": palabras_por_minuto,
        "precision": precision,
        "omisiones": omisiones,
        "sustituciones": sustituciones,
        "repeticiones": repeticiones,
        "tiempoSeg": tiempo_seg,
        "totalPalabras": total,
        "observaciones": OBSERVACION,
    }


def generar_resultado(tipo: str, participante_id: str, tarea: str, **opciones: Any) -> dict[str, Any]:
    if tipo == "habla":
        return generar_resultado_habla(participante_id, tarea, opciones.get("duracion_seg", 0))
    if tipo == "lectura":
        return generar_resultado_lectura(
            participante_id,
            tarea,
            opciones.get("duracion_seg", 0),
            opciones.get("total_palabras"),
        )
    raise ValueError(f"Tipo de evaluación no soportado: {tipo}")
