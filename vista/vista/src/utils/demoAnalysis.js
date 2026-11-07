/* =========================================================
   Generador de resultados SIMULADOS
   ---------------------------------------------------------
   Se utiliza únicamente mientras no existe conexión con el
   backend de IA. Todo resultado se marca como demostración y
   NO constituye un diagnóstico clínico.
   ========================================================= */

function semilla(texto) {
  return String(texto)
    .split("")
    .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 100000, 7);
}

function entre(semillaBase, min, max, desplazamiento = 0) {
  const rango = max - min + 1;
  return min + ((semillaBase + desplazamiento * 17) % rango);
}

const FONEMAS = ["/r/", "/rr/", "/s/", "/l/", "/tr/", "/bl/", "/k/", "/g/"];

const ESTADOS_FONEMA = ["Correcto", "Correcto", "Correcto", "Sustitución", "Omisión", "Distorsión"];

export function generarResultadoDemostracion(tipo, participante, opciones = {}) {
  const base = semilla(
    `${tipo}-${participante?.id ?? "anon"}-${opciones.tarea ?? ""}-${Date.now()}`
  );

  if (tipo === "habla") {
    const precision = entre(base, 72, 97);
    const omisiones = entre(base, 0, 2, 1);
    const sustituciones = entre(base, 0, 3, 2);
    const distorsiones = entre(base, 0, 2, 3);
    const fonemasEvaluados = 18 + (base % 7);

    const fonemas = FONEMAS.slice(0, 5).map((fonema, indice) => {
      const estado = ESTADOS_FONEMA[(base + indice * 3) % ESTADOS_FONEMA.length];
      return {
        fonema,
        estado,
        ejemplo:
          estado === "Correcto"
            ? "Producción esperada"
            : `Muestra simulada de ${estado.toLowerCase()} en ${fonema}`,
      };
    });

    const nivel = precision >= 92 ? "adecuado" : precision >= 80 ? "leve" : "revisar";

    return {
      esDemostracion: true,
      generadoEn: new Date().toISOString(),
      nivel,
      precision,
      fonemasEvaluados,
      omisiones,
      sustituciones,
      distorsiones,
      fonemas,
      observaciones:
        "Resultado SIMULADO de demostración. No proviene de un modelo de inteligencia artificial y no constituye un diagnóstico. Úsese solo para validar la interfaz.",
    };
  }

  const totalPalabras = opciones.totalPalabras || entre(base, 78, 130, 9);
  const duracionAudio = Number(opciones.duracionSeg) || 0;
  let palabrasPorMinuto;
  let tiempoSeg;

  if (duracionAudio >= 15) {
    palabrasPorMinuto = Math.min(
      200,
      Math.max(20, Math.round((totalPalabras / duracionAudio) * 60))
    );
    tiempoSeg = Math.round(duracionAudio);
  } else {
    palabrasPorMinuto = entre(base, 52, 112);
    tiempoSeg = Math.max(20, Math.round((totalPalabras / palabrasPorMinuto) * 60));
  }

  const precision = entre(base, 80, 98, 4);
  const omisiones = entre(base, 0, 5, 5);
  const sustituciones = entre(base, 0, 4, 6);
  const repeticiones = entre(base, 0, 4, 7);

  const nivel =
    precision >= 94 && palabrasPorMinuto >= 75
      ? "adecuado"
      : precision >= 86 && palabrasPorMinuto >= 60
        ? "leve"
        : "revisar";

  return {
    esDemostracion: true,
    generadoEn: new Date().toISOString(),
    nivel,
    palabrasPorMinuto,
    precision,
    omisiones,
    sustituciones,
    repeticiones,
    tiempoSeg,
    totalPalabras,
    observaciones:
      "Resultado SIMULADO de demostración. No proviene de un modelo de inteligencia artificial y no constituye un diagnóstico. Úsese solo para validar la interfaz.",
  };
}

export function calcularNivel(tipo, resultado) {
  if (!resultado) return "proceso";
  if (tipo === "habla") {
    if (resultado.precision >= 92) return "adecuado";
    if (resultado.precision >= 80) return "leve";
    return "revisar";
  }
  if (resultado.precision >= 94 && resultado.palabrasPorMinuto >= 75) return "adecuado";
  if (resultado.precision >= 86 && resultado.palabrasPorMinuto >= 60) return "leve";
  return "revisar";
}
