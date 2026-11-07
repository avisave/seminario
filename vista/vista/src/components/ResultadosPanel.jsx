import { FlaskConical, Info, Timer } from "lucide-react";
import { NivelBadge } from "./Badge.jsx";
import { formatDuracion, formatFechaHora } from "../utils/format.js";
import "../styles/components.css";

function Metrica({ label, valor, unidad }) {
  return (
    <div className="metric">
      <span className="metric-label">{label}</span>
      <strong className="metric-value">
        {valor}
        {unidad && <small>{unidad}</small>}
      </strong>
    </div>
  );
}

export default function ResultadosPanel({ evaluacion, participante, compacto = false }) {
  if (!evaluacion?.resultado) return null;

  const { resultado, tipo } = evaluacion;
  const esHabla = tipo === "habla";

  return (
    <div className={`results-panel ${compacto ? "results-panel--compact" : ""}`}>
      <div className="results-head">
        <div>
          <span className="results-eyebrow">
            {esHabla ? "Análisis del habla" : "Análisis de lectura"}
          </span>
          <h2>
            {participante ? participante.nombre : "Participante"} · {evaluacion.codigo}
          </h2>
          <p>
            {evaluacion.tarea} · {formatFechaHora(evaluacion.fecha)}
          </p>
        </div>
        <div className="results-head-badges">
          <NivelBadge nivel={resultado.nivel} />
          <span className="demo-chip">
            <FlaskConical size={12} />
            Datos simulados
          </span>
        </div>
      </div>

      <div className="metric-grid">
        {esHabla ? (
          <>
            <Metrica label="Precisión articulatoria" valor={resultado.precision} unidad="%" />
            <Metrica label="Fonemas evaluados" valor={resultado.fonemasEvaluados} />
            <Metrica label="Omisiones" valor={resultado.omisiones} />
            <Metrica label="Sustituciones" valor={resultado.sustituciones} />
            <Metrica label="Distorsiones" valor={resultado.distorsiones} />
            <Metrica label="Duración de la muestra" valor={formatDuracion(evaluacion.duracionSeg)} />
          </>
        ) : (
          <>
            <Metrica label="Velocidad lectora" valor={resultado.palabrasPorMinuto} unidad="ppm" />
            <Metrica label="Precisión lectora" valor={resultado.precision} unidad="%" />
            <Metrica label="Omisiones" valor={resultado.omisiones} />
            <Metrica label="Sustituciones" valor={resultado.sustituciones} />
            <Metrica label="Repeticiones" valor={resultado.repeticiones} />
            <Metrica
              label="Tiempo de lectura"
              valor={formatDuracion(resultado.tiempoSeg ?? evaluacion.duracionSeg)}
            />
          </>
        )}
      </div>

      {esHabla && resultado.fonemas?.length > 0 && (
        <div className="fonemas-block">
          <div className="fonemas-head">
            <h3>Detalle por fonema</h3>
            <span>Muestra simulada</span>
          </div>
          <div className="table-responsive">
            <table className="data-table fonemas-table">
              <thead>
                <tr>
                  <th>Fonema</th>
                  <th>Estado</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {resultado.fonemas.map((fonema, indice) => (
                  <tr key={`${fonema.fonema}-${indice}`}>
                    <td>
                      <span className="code-pill">{fonema.fonema}</span>
                    </td>
                    <td>
                      <span
                        className={`fonema-estado ${
                          fonema.estado === "Correcto"
                            ? "fonema-estado--ok"
                            : "fonema-estado--alerta"
                        }`}
                      >
                        {fonema.estado}
                      </span>
                    </td>
                    <td>{fonema.ejemplo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!esHabla && (
        <div className="lectura-resumen">
          <div className="lectura-resumen-icon">
            <Timer size={18} />
          </div>
          <div>
            <strong>Muestra analizada</strong>
            <p>
              {resultado.totalPalabras ?? "—"} palabras en{" "}
              {formatDuracion(resultado.tiempoSeg ?? evaluacion.duracionSeg)} · origen del audio:{" "}
              {evaluacion.origenAudio === "archivo" ? "archivo cargado" : "grabación en vivo"}
            </p>
          </div>
        </div>
      )}

      <div className="results-observaciones">
        <h3>Observaciones</h3>
        <p>{resultado.observaciones}</p>
      </div>

      <div className="notice notice--warning results-disclaimer">
        <Info size={16} />
        <div>
          <strong>Resultado de demostración</strong>
          Este resultado es ficticio y no proviene de un modelo de inteligencia artificial. No
          constituye un diagnóstico médico ni reemplaza la evaluación de un profesional.
        </div>
      </div>
    </div>
  );
}
