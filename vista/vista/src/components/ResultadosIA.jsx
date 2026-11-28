import { AlertTriangle, BrainCircuit, CheckCircle2, Info } from "lucide-react";
import Badge from "./Badge.jsx";
import "../styles/components.css";

const ESTADOS = {
  completado: { label: "Completado", tone: "success" },
  parcial: { label: "Parcial", tone: "yellow" },
  no_disponible: { label: "No disponible", tone: "neutral" },
  omitido: { label: "Omitido", tone: "neutral" },
  error: { label: "Con error", tone: "danger" },
};

function numero(valor, decimales = 3) {
  if (valor === null || valor === undefined || valor === "") return "—";
  return Number(valor).toFixed(decimales);
}

function Dato({ etiqueta, valor }) {
  return (
    <div className="metric">
      <span className="metric-label">{etiqueta}</span>
      <strong className="metric-value ia-dato">{valor ?? "—"}</strong>
    </div>
  );
}

export default function ResultadosIA({ datos, compacto = false }) {
  if (!datos) return null;

  const wav = datos.wav2vec2 || {};
  const audio = datos.audio || {};
  const caracteristicas = datos.caracteristicas || {};
  const modelos = datos.modelos || [];
  const entrenamiento = datos.entrenamiento || {};
  const estado = ESTADOS[datos.estado] ?? ESTADOS.parcial;
  const estadoWav = ESTADOS[wav.estado] ?? ESTADOS.no_disponible;
  const matriz = datos.matrizConfusion;
  const etiquetas =
    entrenamiento.metricas?.modelos?.SVM?.etiquetas ??
    modeloConMetricas(modelos)?.metricas?.etiquetas ??
    [];

  function modeloConMetricas(lista) {
    return lista.find((modelo) => modelo.metricas);
  }

  const filas = [
    {
      nombre: "wav2vec 2.0",
      estado: wav.estado,
      entrenado: Boolean(wav.transcripcion || wav.embedding),
      prediccion: wav.transcripcion || null,
      detalle: estadoWav.label,
      metricas: null,
    },
    ...modelos.map((modelo) => ({
      nombre: modelo.nombre,
      estado: modelo.entrenado ? "completado" : "no_disponible",
      entrenado: Boolean(modelo.entrenado),
      prediccion: modelo.prediccion,
      detalle: modelo.detalle,
      metricas: modelo.metricas,
    })),
  ];

  return (
    <section className={`ia-panel ${compacto ? "ia-panel--compact" : ""}`}>
      <div className="ia-panel-head">
        <div>
          <span className="results-eyebrow">
            <BrainCircuit size={14} /> Resultados de inteligencia artificial
          </span>
          <h3>Análisis técnico de la muestra</h3>
        </div>
        <div className="ia-panel-badges">
          <Badge tone={estado.tone}>{estado.label}</Badge>
          {entrenamiento.fuente === "sintetico" && (
            <Badge tone="yellow">Modelo con datos sintéticos</Badge>
          )}
        </div>
      </div>

      <p className="ia-panel-resumen">
        Características extraídas del audio real. Los modelos comparativos son experimentales y
        sus cifras se muestran solo cuando existe un modelo entrenado.
      </p>

      <div className="metric-grid ia-metric-grid">
        <Dato etiqueta="Duración de la señal" valor={`${numero(audio.duracionSeg, 2)} s`} />
        <Dato
          etiqueta="Coeficientes MFCC"
          valor={caracteristicas.mfcc?.nCoeficientes ?? "—"}
        />
        <Dato etiqueta="Pausas detectadas" valor={caracteristicas.pausas?.cantidad ?? "—"} />
        <Dato etiqueta="wav2vec 2.0" valor={estadoWav.label} />
      </div>

      {wav.transcripcion && (
        <div className="ia-transcripcion">
          <strong>Transcripción estimada</strong>
          <p>{wav.transcripcion}</p>
          {wav.alineacionEstimada && (
            <span className="ia-transcripcion-detalle">
              {wav.alineacionEstimada.coincidencias} coincidencias ·{" "}
              {wav.alineacionEstimada.omisionesEstimadas} omisiones estimadas ·{" "}
              {wav.alineacionEstimada.sustitucionesEstimadas} sustituciones estimadas
            </span>
          )}
        </div>
      )}

      {!wav.transcripcion && wav.detalle && (
        <div className="notice notice--neutral ia-notice">
          <Info size={15} />
          <div>
            <strong>wav2vec 2.0: {estadoWav.label}</strong>
            {wav.detalle}
          </div>
        </div>
      )}

      <div className="ia-modelos">
        <h4>Comparación de modelos</h4>
        <div className="table-responsive">
          <table className="data-table ia-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Estado</th>
                <th>Resultado</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1</th>
                <th>AUC</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.nombre}>
                  <td>
                    <span className="code-pill">{fila.nombre}</span>
                  </td>
                  <td>
                    <Badge tone={ESTADOS[fila.estado]?.tone ?? "neutral"}>
                      {ESTADOS[fila.estado]?.label ?? fila.estado}
                    </Badge>
                  </td>
                  <td className="ia-resultado">
                    {fila.entrenado ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>{fila.prediccion || fila.detalle}</span>
                      </>
                    ) : (
                      <span title={fila.detalle}>No disponible</span>
                    )}
                  </td>
                  <td>{numero(fila.metricas?.accuracy)}</td>
                  <td>{numero(fila.metricas?.precision)}</td>
                  <td>{numero(fila.metricas?.recall)}</td>
                  <td>{numero(fila.metricas?.f1)}</td>
                  <td>{numero(fila.metricas?.auc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!entrenamiento.entrenado && (
          <p className="ia-nota">
            {entrenamiento.detalle || "No hay modelo entrenado; las métricas quedan en «—»."}
          </p>
        )}
      </div>

      {matriz?.length > 0 && (
        <div className="ia-matriz">
          <h4>Matriz de confusión</h4>
          <div className="table-responsive">
            <table className="data-table ia-matrix">
              <thead>
                <tr>
                  <th>Real / Predicho</th>
                  {etiquetas.map((etiqueta) => (
                    <th key={etiqueta}>{etiqueta}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matriz.map((fila, indice) => (
                  <tr key={etiquetas[indice] ?? indice}>
                    <th>{etiquetas[indice] ?? indice}</th>
                    {fila.map((valor, columna) => (
                      <td key={columna}>{valor}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {entrenamiento.fuente && (
            <p className="ia-nota">
              Métricas calculadas con partición por participante · fuente:{" "}
              <strong>{entrenamiento.fuente}</strong>
            </p>
          )}
        </div>
      )}

      {datos.advertencias?.length > 0 && (
        <div className="notice notice--warning ia-notice">
          <AlertTriangle size={15} />
          <div>
            <strong>Advertencias</strong>
            <ul>
              {datos.advertencias.slice(0, 4).map((advertencia, indice) => (
                <li key={indice}>{advertencia}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
