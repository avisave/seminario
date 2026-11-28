import { BookOpenCheck, FlaskConical, Headphones, Info, Mic, Timer } from "lucide-react";
import { NivelBadge } from "./Badge.jsx";
import ResultadosIA from "./ResultadosIA.jsx";
import { audioUrl } from "../api.js";
import { formatDuracion, formatFechaHora } from "../utils/format.js";
import "../styles/components.css";

function Metrica({ label, valor, unidad }) {
  const sinValor = valor === null || valor === undefined || valor === "";
  return (
    <div className="metric">
      <span className="metric-label">{label}</span>
      <strong className="metric-value">
        {sinValor ? "—" : valor}
        {!sinValor && unidad && <small>{unidad}</small>}
      </strong>
    </div>
  );
}

function MetricasHabla({ resultado, evaluacion }) {
  return (
    <div className="metric-grid">
      <Metrica label="Precisión articulatoria" valor={resultado.precision} unidad="%" />
      <Metrica label="Fonemas evaluados" valor={resultado.fonemasEvaluados} />
      <Metrica label="Omisiones" valor={resultado.omisiones} />
      <Metrica label="Sustituciones" valor={resultado.sustituciones} />
      <Metrica label="Distorsiones" valor={resultado.distorsiones} />
      <Metrica label="Duración de la muestra" valor={formatDuracion(evaluacion.duracionSeg)} />
    </div>
  );
}

function MetricasLectura({ resultado, evaluacion }) {
  return (
    <div className="metric-grid">
      <Metrica label="Velocidad lectora" valor={resultado.palabrasPorMinuto} unidad="ppm" />
      <Metrica label="Precisión lectora" valor={resultado.precision} unidad="%" />
      <Metrica label="Omisiones" valor={resultado.omisiones} />
      <Metrica label="Sustituciones" valor={resultado.sustituciones} />
      <Metrica label="Repeticiones" valor={resultado.repeticiones} />
      <Metrica
        label="Tiempo de lectura"
        valor={formatDuracion(resultado.tiempoSeg ?? evaluacion.duracionSeg)}
      />
    </div>
  );
}

function BloqueFonemas({ resultado }) {
  if (!resultado?.fonemas?.length) return null;
  return (
    <div className="fonemas-block">
      <div className="fonemas-head">
        <h3>Detalle por fonema</h3>
        <span>
          {resultado.esDemostracion === false ? "Estimación técnica" : "Muestra simulada"}
        </span>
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
                      fonema.estado === "Correcto" ? "fonema-estado--ok" : "fonema-estado--alerta"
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
  );
}

function ResumenLectura({ resultado, evaluacion }) {
  return (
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
  );
}

function BloqueAudio({ evaluacion }) {
  if (!evaluacion.audioId) return null;
  return (
    <div className="results-audio">
      <Headphones size={18} />
      <div>
        <strong>Muestra de audio almacenada en MongoDB</strong>
        <span>{evaluacion.audioNombre || "Audio de la evaluación"}</span>
        <audio controls preload="metadata" src={audioUrl(evaluacion.audioId)}>
          Tu navegador no soporta la reproducción de audio.
        </audio>
      </div>
    </div>
  );
}

export default function ResultadosPanel({ evaluacion, participante, compacto = false }) {
  if (!evaluacion?.resultado) return null;

  const { resultado, tipo } = evaluacion;
  const esHabla = tipo === "habla";
  const esCombinado = Boolean(resultado?.habla && resultado?.lectura);
  const esSimulado = resultado.ia
    ? resultado.ia.fuente === "simulado"
    : resultado.esDemostracion !== false &&
      resultado.habla?.esDemostracion !== false &&
      resultado.lectura?.esDemostracion !== false;

  const titulo = esCombinado
    ? "Evaluación integral · habla y lectura"
    : esHabla
      ? "Análisis del habla"
      : "Análisis de lectura";

  return (
    <div className={`results-panel ${compacto ? "results-panel--compact" : ""}`}>
      <div className="results-head">
        <div>
          <span className="results-eyebrow">{titulo}</span>
          <h2>
            {participante ? participante.nombre : "Participante"} · {evaluacion.codigo}
          </h2>
          <p>
            {evaluacion.tarea} · {formatFechaHora(evaluacion.fecha)}
          </p>
        </div>
        <div className="results-head-badges">
          {esCombinado ? (
            <>
              <span className="results-nivel-label">
                <Mic size={12} /> Habla
              </span>
              <NivelBadge nivel={resultado.habla.nivel} />
              <span className="results-nivel-label">
                <BookOpenCheck size={12} /> Lectura
              </span>
              <NivelBadge nivel={resultado.lectura.nivel} />
            </>
          ) : (
            <NivelBadge nivel={resultado.nivel} />
          )}
          <span className="demo-chip">
            <FlaskConical size={12} />
            {esSimulado ? "Datos simulados" : "Audio real · IA"}
          </span>
        </div>
      </div>

      {esCombinado ? (
        <>
          <div className="results-seccion-titulo">
            <Mic size={15} /> Habla
          </div>
          <MetricasHabla resultado={resultado.habla} evaluacion={evaluacion} />
          <BloqueFonemas resultado={resultado.habla} />

          <div className="results-seccion-titulo">
            <BookOpenCheck size={15} /> Lectura
          </div>
          <MetricasLectura resultado={resultado.lectura} evaluacion={evaluacion} />
          <ResumenLectura resultado={resultado.lectura} evaluacion={evaluacion} />

          <BloqueAudio evaluacion={evaluacion} />

          <div className="results-observaciones">
            <h3>Observaciones</h3>
            <p>
              <strong>Habla:</strong> {resultado.habla.observaciones}
            </p>
            <p>
              <strong>Lectura:</strong> {resultado.lectura.observaciones}
            </p>
          </div>
        </>
      ) : (
        <>
          {esHabla ? (
            <MetricasHabla resultado={resultado} evaluacion={evaluacion} />
          ) : (
            <MetricasLectura resultado={resultado} evaluacion={evaluacion} />
          )}

          <BloqueAudio evaluacion={evaluacion} />

          {esHabla && <BloqueFonemas resultado={resultado} />}
          {!esHabla && <ResumenLectura resultado={resultado} evaluacion={evaluacion} />}

          <div className="results-observaciones">
            <h3>Observaciones</h3>
            <p>{resultado.observaciones}</p>
          </div>
        </>
      )}

      <ResultadosIA datos={resultado.ia} compacto={compacto} />

      <div className="notice notice--warning results-disclaimer">
        <Info size={16} />
        <div>
          <strong>{esSimulado ? "Resultado de demostración" : "Resultado experimental"}</strong>
          {esSimulado ? (
            <>
              Este resultado es ficticio y no proviene de un modelo de inteligencia artificial. No
              constituye un diagnóstico médico ni reemplaza la evaluación de un profesional.
            </>
          ) : (
            <>
              Este resultado se calculó sobre la muestra de audio real con modelos experimentales.
              Las cifras descriptivas y las predicciones no constituyen un diagnóstico médico ni
              reemplazan la evaluación de un profesional.
            </>
          )}
        </div>
      </div>
    </div>
  );
}
