import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpenCheck,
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
import { api } from "../api.js";
import { TEXTOS_LECTURA } from "../data/mockData.js";
import { useDemoProcessing } from "../hooks/useDemoProcessing.js";
import "../styles/evaluaciones.css";

const TEXTO = TEXTOS_LECTURA[0];
const TAREA_NOMBRE = "Prueba integral: lectura en voz alta";

export default function Evaluacion() {
  const {
    participantes,
    obtenerParticipante,
    agregarEvaluacion,
    analizarMuestra: solicitarAnalisis,
    mostrarToast,
  } = useApp();

  const [participanteId, setParticipanteId] = useState("");
  const [audio, setAudio] = useState(null);
  const [analisis, setAnalisis] = useState(null);
  const [guardada, setGuardada] = useState(false);
  const [leyendo, setLeyendo] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [modo, setModo] = useState("ia");
  const leyendoRef = useRef(false);

  const { procesando, paso, pasos, iniciar, cancelar } = useDemoProcessing();

  const participante = obtenerParticipante(participanteId);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    let activo = true;
    api.estadoIA()
      .then((estado) => {
        if (activo && !estado?.servicio?.conectado) setModo("simulado");
      })
      .catch(() => {
        if (activo) setModo("simulado");
      });
    return () => {
      activo = false;
    };
  }, []);

  function detenerVoz() {
    window.speechSynthesis?.cancel();
    leyendoRef.current = false;
    setLeyendo(false);
  }

  function escucharMaterial(contenido, etiqueta) {
    if (leyendoRef.current) {
      detenerVoz();
      return;
    }
    if (!("speechSynthesis" in window)) {
      mostrarToast("Este navegador no permite la lectura en voz alta.", "danger");
      return;
    }

    function hablar() {
      const mensaje = new SpeechSynthesisUtterance(contenido);
      mensaje.lang = "es-CL";
      mensaje.rate = 0.9;
      const vozEspañol = window.speechSynthesis
        .getVoices()
        .find((voz) => voz.lang.toLowerCase().startsWith("es"));
      if (vozEspañol) mensaje.voice = vozEspañol;
      mensaje.onend = () => {
        leyendoRef.current = false;
        setLeyendo(false);
      };
      mensaje.onerror = () => {
        leyendoRef.current = false;
        setLeyendo(false);
      };
      window.speechSynthesis.speak(mensaje);
      leyendoRef.current = true;
      setLeyendo(true);
    }

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener("voiceschanged", hablar, { once: true });
      mostrarToast(`Preparando la voz para ${etiqueta}…`, "info");
      return;
    }
    hablar();
  }

  function cambiarParticipante(id) {
    detenerVoz();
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

    detenerVoz();
    setAnalisis(null);
    setGuardada(false);

    iniciar(async () => {
      try {
        const subido = audio?.blob
          ? await api.subirAudio(audio.blob, audio.nombre, {
              participanteId: participante.id,
              tipo: "combinado",
              origenAudio: audio.origen,
            })
          : null;

        const payload = {
          participanteId: participante.id,
          tarea: TAREA_NOMBRE,
          duracionSeg: audio.duracionSeg,
          origenAudio: audio.origen,
          totalPalabras: TEXTO.palabras,
          audioId: subido?.audioId ?? null,
          audioNombre: audio?.nombre ?? null,
          textoObjetivo: TEXTO.contenido,
        };
        const resultado =
          modo === "ia"
            ? await api.analizarIA(payload)
            : await solicitarAnalisis("combinado", payload);
        setAnalisis(resultado);
        mostrarToast(
          modo === "ia"
            ? "Análisis con IA completado sobre la grabación real."
            : "Análisis simulado generado por el backend.",
          "success",
        );
      } catch (error) {
        mostrarToast(
          `No se pudo analizar la muestra: ${error.message}${
            modo === "ia" ? ". Puedes probar el modo simulado." : ""
          }`,
          "danger",
        );
      }
    });
  }

  async function guardarEnHistorial() {
    if (!analisis || !participante) return;
    try {
      await agregarEvaluacion({
        participanteId: participante.id,
        tipo: "combinado",
        tarea: analisis.tarea,
        duracionSeg: analisis.duracionSeg,
        origenAudio: analisis.origenAudio,
        resultado: analisis.resultado,
        estado: "completada",
        esDemostracion: analisis?.fuente !== "modelo",
        audioId: analisis.audioId ?? null,
        audioNombre: analisis.audioNombre ?? null,
      });
      setGuardada(true);
      mostrarToast("Evaluación integral guardada en el backend.", "success");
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
        tipo: "combinado",
        participanteId,
        ...analisis,
      }
    : null;

  return (
    <div className="page">
      <PageHeader
        tag="Evaluación integral"
        title="Evaluación del habla y la lectura"
        subtitle={`Una sola prueba: el participante lee el texto en voz alta en una misma grabación. ${
          modo === "ia"
            ? "El backend extrae características reales y aplica modelos experimentales."
            : "El backend genera indicadores simulados de habla y de lectura."
        }`}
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
          <strong>Una prueba para habla y lectura</strong>
          El audio se envía al backend y se conserva en MongoDB; los datos estructurados se guardan
          en PostgreSQL.{" "}
          {modo === "ia"
            ? "El modo IA extrae MFCC y pausas de la grabación, usa wav2vec 2.0 si está disponible y compara SVM con Random Forest. Es una demostración técnica, no un diagnóstico."
            : "El servidor genera cifras ficticias para ambos análisis: no ejecuta un modelo clínico ni produce un diagnóstico."}
        </div>
      </div>

      <div className="evaluaciones-layout">
        <div className="eval-main">
          <StepCard
            numero="1"
            titulo="Selecciona al participante"
            descripcion="La evaluación integral se asociará al participante elegido."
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
            titulo="Material de la prueba"
            descripcion="El participante debe leer el texto en voz alta en la misma grabación."
            bloqueado={!participante}
            completado={Boolean(participante)}
          >
            <div className="material-bloque">
              <div className="material-bloque-head">
                <div>
                  <strong>
                    <BookOpenCheck size={14} /> Texto para leer
                  </strong>
                  <span>
                    {TEXTO.titulo} · {TEXTO.palabras} palabras · nivel {TEXTO.nivel.toLowerCase()}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => escucharMaterial(TEXTO.contenido, "el texto")}
                  disabled={procesando}
                >
                  {leyendo ? <Square size={14} /> : <Volume2 size={15} />}
                  Escuchar texto
                </button>
              </div>
              <p className="reading-text">{TEXTO.contenido}</p>
            </div>
          </StepCard>

          <StepCard
            numero="3"
            titulo="Graba la prueba completa"
            descripcion="Lee el texto completo en voz alta, sin detener la grabación."
            bloqueado={!participante}
            completado={Boolean(audio)}
          >
            <AudioRecorder
              key={resetKey}
              onAudioChange={cambiarAudio}
              disabled={procesando || !participante}
            />
            <div className="modo-analisis">
              <span className="modo-analisis-label">Modo de análisis</span>
              <div className="modo-analisis-opciones">
                <button
                  type="button"
                  className={`modo-analisis-btn ${modo === "ia" ? "modo-analisis-btn--activo" : ""}`}
                  onClick={() => setModo("ia")}
                  disabled={procesando}
                >
                  IA real
                </button>
                <button
                  type="button"
                  className={`modo-analisis-btn ${modo === "simulado" ? "modo-analisis-btn--activo" : ""}`}
                  onClick={() => setModo("simulado")}
                  disabled={procesando}
                >
                  Simulado
                </button>
              </div>
            </div>
          </StepCard>

          {procesando && <ProcessingStatus pasos={pasos} pasoActual={paso} />}

          <div className="eval-actions">
            <p className="eval-actions-hint">
              {!participante
                ? "Selecciona un participante para continuar."
                : !audio
                  ? "Agrega una muestra de audio para habilitar el análisis."
                  : modo === "ia"
                    ? "La prueba está lista. El backend analizará la grabación con IA."
                    : "La prueba está lista. El backend generará habla y lectura simuladas."}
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
                  Analizar prueba integral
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
                    ? "La evaluación integral fue guardada en el historial del backend."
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
              Antes de la prueba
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
                Lee el texto en voz alta en una sola grabación.
              </li>
              <li>
                <CheckCircle2 size={14} />
                No corrijas durante la prueba; registra la muestra completa.
              </li>
            </ul>
          </section>

          <section className="eval-side-card">
            <h2>
              <Headphones size={16} />
              Qué se observa
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                Habla: precisión articulatoria y fonemas.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Lectura: fluidez, velocidad y precisión.
              </li>
              <li>
                <CheckCircle2 size={14} />
                Omisiones, sustituciones y repeticiones.
              </li>
            </ul>
          </section>

          <section className="eval-side-card">
            <h2>
              <Info size={16} />
              Sobre la muestra
            </h2>
            <ul className="eval-side-list">
              <li>
                <CheckCircle2 size={14} />
                El audio se envía al backend y puede reproducirse desde el historial.
              </li>
              <li>
                <CheckCircle2 size={14} />
                No se guarda en localStorage ni se envía a servicios externos.
              </li>
            </ul>
          </section>

          <section className="eval-side-card eval-side-card--demo">
            <h2>
              <Sparkles size={16} />
              {modo === "ia" ? "Análisis con IA en el backend" : "Análisis simulado en el backend"}
            </h2>
            {modo === "ia" ? (
              <>
                <p>
                  El servicio de IA extrae características acústicas reales, intenta transcribir
                  con wav2vec 2.0 y compara SVM con Random Forest. Las métricas aparecen solo si
                  existe un modelo entrenado. No es un diagnóstico clínico.
                </p>
                <span className="badge badge--cyan">Audio real · modelo experimental</span>
              </>
            ) : (
              <>
                <p>
                  El backend genera los indicadores de habla y lectura de forma ficticia y los
                  guarda en PostgreSQL. No hay un modelo de inteligencia artificial entrenado ni un
                  diagnóstico clínico.
                </p>
                <span className="badge badge--yellow">Datos simulados</span>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
