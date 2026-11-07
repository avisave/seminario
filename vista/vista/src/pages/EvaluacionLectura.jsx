import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpenCheck,
  CheckCircle2,
  History,
  Info,
  Lightbulb,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StepCard from "../components/StepCard.jsx";
import ParticipanteSelect from "../components/ParticipanteSelect.jsx";
import AudioRecorder from "../components/AudioRecorder.jsx";
import ProcessingStatus from "../components/ProcessingStatus.jsx";
import ResultadosPanel from "../components/ResultadosPanel.jsx";
import { useApp } from "../context/AppContext.jsx";
import { TEXTOS_LECTURA } from "../data/mockData.js";
import { useDemoProcessing } from "../hooks/useDemoProcessing.js";
import "../styles/evaluaciones.css";

export default function EvaluacionLectura() {
  const {
    participantes,
    obtenerParticipante,
    agregarEvaluacion,
    analizarMuestra: solicitarAnalisis,
    mostrarToast,
  } = useApp();

  const [participanteId, setParticipanteId] = useState("");
  const [textoId, setTextoId] = useState(TEXTOS_LECTURA[0].id);
  const [audio, setAudio] = useState(null);
  const [analisis, setAnalisis] = useState(null);
  const [guardada, setGuardada] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [leyendo, setLeyendo] = useState(false);

  const { procesando, paso, pasos, iniciar, cancelar } = useDemoProcessing();

  const participante = obtenerParticipante(participanteId);
  const texto = TEXTOS_LECTURA.find((item) => item.id === textoId) ?? TEXTOS_LECTURA[0];

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function detenerVoz() {
    window.speechSynthesis?.cancel();
    setLeyendo(false);
  }

  function cambiarParticipante(id) {
    setParticipanteId(id);
    setAnalisis(null);
    setGuardada(false);
  }

  function cambiarTexto(id) {
    detenerVoz();
    setTextoId(id);
    setAnalisis(null);
    setGuardada(false);
  }

  function cambiarAudio(datos) {
    setAudio(datos);
    setAnalisis(null);
    setGuardada(false);
  }

  function escucharEjemplo() {
    if (leyendo) {
      detenerVoz();
      return;
    }
    if (!("speechSynthesis" in window)) {
      mostrarToast("Este navegador no permite la lectura en voz alta.", "danger");
      return;
    }
    const mensaje = new SpeechSynthesisUtterance(texto.contenido);
    mensaje.lang = "es-CL";
    mensaje.rate = 0.9;
    mensaje.onend = () => setLeyendo(false);
    mensaje.onerror = () => setLeyendo(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(mensaje);
    setLeyendo(true);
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
        const resultado = await solicitarAnalisis("lectura", {
          participanteId: participante.id,
          tarea: `Texto: ${texto.titulo}`,
          duracionSeg: audio.duracionSeg,
          origenAudio: audio.origen,
          totalPalabras: texto.palabras,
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
        tipo: "lectura",
        tarea: analisis.tarea,
        duracionSeg: analisis.resultado.tiempoSeg ?? analisis.duracionSeg,
        origenAudio: analisis.origenAudio,
        resultado: analisis.resultado,
        estado: "completada",
        esDemostracion: true,
      });
      setGuardada(true);
      mostrarToast("Evaluación de lectura guardada en el backend.", "success");
    } catch (error) {
      mostrarToast(`No se pudo guardar la evaluación: ${error.message}`, "danger");
    }
  }

  function nuevaEvaluacion() {
    cancelar();
    detenerVoz();
    setAnalisis(null);
    setGuardada(false);
    setAudio(null);
    setResetKey((valor) => valor + 1);
  }

  const evaluacionVista = analisis
    ? {
        codigo: "VISTA-PREVIA",
        tipo: "lectura",
        participanteId,
        ...analisis,
      }
    : null;

  return (
    <div className="page">
      <PageHeader
        tag="Módulo de lectura"
        title="Evaluación de lectura"
        subtitle="Registra una lectura en voz alta para observar fluidez, velocidad, omisiones, sustituciones y repeticiones."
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
          El backend recibe los metadatos de la muestra y genera indicadores de demostración. El
          audio permanece en el navegador; no se ejecuta inteligencia artificial ni se entrega un
          diagnóstico.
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
            titulo="Elige el texto de lectura"
            descripcion="Selecciona un texto según el nivel de la muestra."
            bloqueado={!participante}
            completado={Boolean(participante)}
          >
            <div className="reading-grid">
              {TEXTOS_LECTURA.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`reading-option ${item.id === textoId ? "reading-option--active" : ""}`}
                  onClick={() => cambiarTexto(item.id)}
                  disabled={procesando}
                >
                  <strong>{item.titulo}</strong>
                  <span>
                    Nivel {item.nivel.toLowerCase()} · {item.palabras} palabras
                  </span>
                </button>
              ))}
            </div>

            <div className="reading-preview">
              <div className="reading-preview-head">
                <div>
                  <strong>{texto.titulo}</strong>
                  <span>
                    {" "}
                    · {texto.palabras} palabras · nivel {texto.nivel.toLowerCase()}
                  </span>
                </div>
                <button type="button" className="btn-secondary btn-sm" onClick={escucharEjemplo}>
                  {leyendo ? <Square size={14} /> : <Volume2 size={15} />}
                  {leyendo ? "Detener lectura" : "Escuchar ejemplo"}
                </button>
              </div>
              <p className="reading-text">{texto.contenido}</p>
            </div>
          </StepCard>

          <StepCard
            numero="3"
            titulo="Graba la lectura en voz alta"
            descripcion="Pide al participante leer el texto completo sin interrupciones."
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
                  ? "Agrega la grabación de la lectura para habilitar el análisis."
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
                  <BookOpenCheck size={17} />
                  Analizar lectura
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
              Antes de la lectura
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                Explica la tarea con calma y sin apurar al participante.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Ubica el micrófono a 20–30 cm y evita ruido de fondo.
              </li>
              <li>
                <CheckCircle2 size={14} />
                No corrijas durante la lectura; registra la muestra completa.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Si el participante se detiene, anota la situación al finalizar.
              </li>
            </ul>
          </section>

          <section className="eval-side-card">
            <h2>
              <Info size={16} />
              Qué se observa
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                Velocidad lectora (palabras por minuto).
              </li>
              <li>
                <CheckCircle2 size={14} />
                Precisión de la lectura.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Omisiones, sustituciones y repeticiones.
              </li>
            </ul>
          </section>

          <section className="eval-side-card eval-side-card--demo">
            <h2>
              <Sparkles size={16} />
              Sin backend conectado
            </h2>
            <p>
              Los indicadores de esta pantalla son de demostración. El texto se usa solo como
              material de lectura y no se envía a ningún servicio externo.
            </p>
            <span className="badge badge--yellow">Datos simulados</span>
          </section>
        </aside>
      </div>
    </div>
  );
}
