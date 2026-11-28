import { CheckCircle2, Loader2 } from "lucide-react";
import "../styles/evaluaciones.css";

export default function ProcessingStatus({ pasos, pasoActual }) {
  const progreso = Math.round((pasoActual / pasos.length) * 100);

  return (
    <div className="processing-card" role="status" aria-live="polite">
      <div className="processing-head">
        <div className="processing-spinner">
          <Loader2 size={22} />
        </div>
        <div>
          <strong>Procesando la muestra…</strong>
          <p>
            El audio se envía al backend y el resultado se genera de forma simulada, sin diagnóstico.
          </p>
        </div>
      </div>

      <div className="processing-progress">
        <div className="processing-progress-fill" style={{ width: `${progreso}%` }} />
      </div>

      <ul className="processing-steps">
        {pasos.map((paso, indice) => {
          const completado = indice < pasoActual;
          const activo = indice === pasoActual;
          return (
            <li
              key={paso}
              className={`processing-step ${completado ? "is-done" : ""} ${
                activo ? "is-active" : ""
              }`}
            >
              <span className="processing-step-icon">
                {completado ? (
                  <CheckCircle2 size={16} />
                ) : activo ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <span className="processing-dot" />
                )}
              </span>
              {paso}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
