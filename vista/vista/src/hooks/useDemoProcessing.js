import { useEffect, useRef, useState } from "react";

const PASOS = [
  "Validando el archivo de audio",
  "Preparando la muestra",
  "Analizando la muestra (simulación)",
  "Generando resultados de demostración",
];

/**
 * Simula el procesamiento local mientras no existe backend de IA.
 * No envía audio a ningún servicio externo.
 */
export function useDemoProcessing() {
  const [procesando, setProcesando] = useState(false);
  const [paso, setPaso] = useState(0);
  const timersRef = useRef([]);

  function limpiarTimers() {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  }

  useEffect(() => {
    return () => limpiarTimers();
  }, []);

  function iniciar(alFinalizar) {
    limpiarTimers();
    setProcesando(true);
    setPaso(0);

    const duraciones = [850, 950, 1200, 900];
    let acumulado = 0;

    duraciones.forEach((duracion, indice) => {
      acumulado += duracion;
      const timer = setTimeout(() => {
        setPaso(indice + 1);
        if (indice === duraciones.length - 1) {
          setProcesando(false);
          alFinalizar?.();
        }
      }, acumulado);
      timersRef.current.push(timer);
    });
  }

  function cancelar() {
    limpiarTimers();
    setProcesando(false);
    setPaso(0);
  }

  return { procesando, paso, pasos: PASOS, iniciar, cancelar };
}
