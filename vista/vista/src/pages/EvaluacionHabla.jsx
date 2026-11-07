import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Headphones,
  History,
  Info,
  Lightbulb,
  Mic,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StepCard from "../components/StepCard.jsx";
import ParticipanteSelect from "../components/ParticipanteSelect.jsx";
import AudioRecorder from "../components/AudioRecorder.jsx";
import ProcessingStatus from "../components/ProcessingStatus.jsx";
import ResultadosPanel from "../components/ResultadosPanel.jsx";
import { useApp } from "../context/AppContext.jsx";
import { TAREAS_HABLA } from "../data/mockData.js";
import { useDemoProcessing } from "../hooks/useDemoProcessing.js";
import "../styles/evaluaciones.css";

export default function EvaluacionHabla() {
  const {
    participantes,
    obtenerParticipante,
    agregarEvaluacion,
    analizarMuestra: solicitarAnalisis,
    mostrarToast,
  } = useApp();

  const [participanteId, setParticipanteId] = useState("");
  const [tareaId, setTareaId] = useState(TAREAS_HABLA[0].id);
  const [audio, setAudio] = useState(null);
  const [analisis, setAnalisis] = useState(null);
  const [guardada, setGuardada] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const { procesando, paso, pasos, iniciar, cancelar } = useDemoProcessing();

  const participante = obtenerParticipante(participanteId);
  const tarea = TAREAS_HABLA.find((item) => item.id === tareaId) ?? TAREAS_HABLA[0];

  function cambiarParticipante(id) {
    setParticipanteId(id);
    setAnalisis(null);
    setGuardada(false);
  }

  function cambiarAudio(datos) {
    setAudio(datos);
    setAnalisis(null);
    setGuardada(false);
  }

  function analizarMuestra() {
    if (!participante || !audio) {
      mostrarToast("Selecciona un participante y agrega una muestra de audio.", "danger");
      return;
    }

    setAnalisis(null);
    setGuardada(false);

    iniciar(async () => {
      try {
        const resultado = await solicitarAnalisis("habla", {
          participanteId: participante.id,
          tarea: tarea.nombre,
          duracionSeg: audio.duracionSeg,
          origenAudio: audio.origen,
        });
        setAnalisis(resultado);
        mostrarToast("Análisis simulado generado por el backend.", "success");
      } catch (error) {
        mostrarToast(`No se pudo analizar la muestra: ${error.message}`, "danger");
      }
    });
  }

  async function guardarEnHistorial() {
    if (!analisis || !participante) return;
    try {
      await agregarEvaluacion({
        participanteId: participante.id,
        tipo: "habla",
        tarea: analisis.tarea,
        duracionSeg: analisis.duracionSeg,
        origenAudio: analisis.origenAudio,
        resultado: analisis.resultado,
        estado: "completada",
        esDemostracion: true,
      });
      setGuardada(true);
      mostrarToast("Evaluación de habla guardada en el backend.", "success");
    } catch (error) {
      mostrarToast(`No se pudo guardar la evaluación: ${error.message}`, "danger");
    }
  }

  function nuevaEvaluacion() {
    cancelar();
    setAnalisis(null);
    setGuardada(false);
    setAudio(null);
    setResetKey((valor) => valor + 1);
  }

  const evaluacionVista = analisis
    ? {
        codigo: "VISTA-PREVIA",
        tipo: "habla",
        participanteId,
        ...analisis,
      }
    : null;

  return (
    <div className="page">
      <PageHeader
        tag="Módulo de habla"
        title="Evaluación del habla"
        subtitle="Analiza una muestra de audio para observar pronunciación, articulación y posibles omisiones, sustituciones o distorsiones de fonemas."
        actions={
          <Link to="/historial" className="btn-ghost">
            <History size={16} />
            Ver historial
          </Link>
        }
      />

      <div className="notice notice--info">
        <Info size={16} />
        <div>
          <strong>Resultados simulados</strong>
          La muestra se conserva en el navegador; solo sus metadatos se envían al backend. El
          servidor no ejecuta un modelo de inteligencia artificial y no produce un diagnóstico.
        </div>
      </div>

      <div className="evaluaciones-layout">
        <div className="eval-main">
          <StepCard
            numero="1"
            titulo="Selecciona al participante"
            descripcion="La evaluación se asociará al participante elegido."
            completado={Boolean(participante)}
          >
            <ParticipanteSelect
              participantes={participantes}
              value={participanteId}
              onChange={cambiarParticipante}
              disabled={procesando}
            />
          </StepCard>

          <StepCard
            numero="2"
            titulo="Elige la tarea de evaluación"
            descripcion="Cada tarea propone un conjunto de palabras para elicitar los fonemas."
            bloqueado={!participante}
            completado={Boolean(participante)}
          >
            <div className="task-grid">
              {TAREAS_HABLA.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`task-card ${item.id === tareaId ? "task-card--active" : ""}`}
                  onClick={() => setTareaId(item.id)}
                  disabled={procesando}
                >
                  <strong>{item.nombre}</strong>
                  <span>{item.palabras.length} palabras de ejemplo</span>
                </button>
              ))}
            </div>

            <div className="task-detail">
              <p>{tarea.indicacion}</p>
              <div className="task-words">
                {tarea.palabras.map((palabra) => (
                  <span key={palabra}>{palabra}</span>
                ))}
              </div>
            </div>
          </StepCard>

          <StepCard
            numero="3"
            titulo="Graba o carga la muestra de audio"
            descripcion="Puedes usar el micrófono o subir un archivo de audio ya grabado."
            bloqueado={!participante}
            completado={Boolean(audio)}
          >
            <AudioRecorder
              key={resetKey}
              onAudioChange={cambiarAudio}
              disabled={procesando || !participante}
            />
          </StepCard>

          {procesando && <ProcessingStatus pasos={pasos} pasoActual={paso} />}

          <div className="eval-actions">
            <p className="eval-actions-hint">
              {!participante
                ? "Selecciona un participante para continuar."
                : !audio
                  ? "Agrega una muestra de audio para habilitar el análisis."
                  : "La muestra está lista. El backend generará un resultado simulado."}
            </p>
            <div className="eval-actions-buttons">
              {procesando ? (
                <button type="button" className="btn-ghost" onClick={cancelar}>
                  Cancelar análisis
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={analizarMuestra}
                  disabled={!participante || !audio}
                >
                  <Mic size={17} />
                  Analizar muestra
                </button>
              )}
            </div>
          </div>

          {evaluacionVista && (
            <>
              <ResultadosPanel evaluacion={evaluacionVista} participante={participante} />

              <div className="result-actions">
                <div className="result-actions-info">
                  <ShieldCheck size={17} />
                  {guardada
                    ? "La evaluación fue guardada en el historial del backend."
                    : "Revisa el resultado antes de guardarlo en el historial del backend."}
                </div>
                <div className="result-actions-buttons">
                  <button type="button" className="btn-ghost" onClick={nuevaEvaluacion}>
                    <RotateCcw size={16} />
                    Nueva evaluación
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={guardarEnHistorial}
                    disabled={guardada}
                  >
                    {guardada ? <CheckCircle2 size={16} /> : <Save size={16} />}
                    {guardada ? "Guardada en historial" : "Guardar en historial"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <aside className="eval-side">
          <section className="eval-side-card">
            <h2>
              <Lightbulb size={16} />
              Buenas prácticas de grabación
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                Usa un espacio silencioso y sin eco.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Mantén el micrófono a 20–30 cm de la boca.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Graba entre 30 y 90 segundos, sin interrupciones.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Pide al participante hablar con su volumen habitual.
              </li>
            </ul>
          </section>

          <section className="eval-side-card">
            <h2>
              <Headphones size={16} />
              Sobre la muestra
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                El audio se usa solo para reproducción local.
              </li>
              <li>
                <CheckCircle2 size={14} />
                No se envía a servidores ni se almacena en el navegador.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Formatos admitidos: los compatibles con tu navegador.
              </li>
            </ul>
          </section>

          <section className="eval-side-card eval-side-card--demo">
            <h2>
              <Sparkles size={16} />
              Sin backend conectado
            </h2>
            <p>
              Los indicadores de esta pantalla son de demostración. Cuando el backend de IA esté
              disponible, el audio se enviará mediante la API correspondiente.
            </p>
            <span className="badge badge--yellow">Datos simulados</span>
          </section>
        </aside>
      </div>
    </div>
  );
}
