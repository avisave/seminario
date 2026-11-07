import { useEffect, useRef, useState } from "react";
import { Mic, Square, Upload, Trash2, RotateCcw, AlertCircle, AudioLines } from "lucide-react";
import { formatDuracion } from "../utils/format.js";
import "../styles/components.css";

const MIME_TIPOS = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

const MAX_BYTES = 25 * 1024 * 1024;

export default function AudioRecorder({ onAudioChange, disabled = false }) {
  const [grabando, setGrabando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [audio, setAudio] = useState(null);
  const [error, setError] = useState("");
  const [soportado] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.MediaRecorder) &&
      Boolean(navigator.mediaDevices?.getUserMedia)
  );

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const inputRef = useRef(null);
  const urlRef = useRef(null);
  const segundosRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  function limpiarUrl() {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }

  function reiniciar() {
    limpiarUrl();
    setAudio(null);
    setSegundos(0);
    setError("");
    onAudioChange?.(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function iniciarGrabacion() {
    setError("");
    if (!soportado) {
      setError("Este navegador no permite grabar audio. Puedes subir un archivo de audio.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MIME_TIPOS.find((tipo) => MediaRecorder.isTypeSupported(tipo));
      const grabador = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

      grabador.ondataavailable = (event) => {
        if (event.data?.size > 0) chunksRef.current.push(event.data);
      };

      grabador.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: grabador.mimeType || "audio/webm",
        });
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        const duracion = Math.max(1, segundosRef.current);
        const datos = {
          url,
          blob,
          duracionSeg: duracion,
          nombre: `grabacion-${Date.now()}.webm`,
          origen: "grabacion",
        };
        setAudio(datos);
        onAudioChange?.(datos);
      };

      grabador.start();
      mediaRecorderRef.current = grabador;
      setGrabando(true);
      setSegundos(0);
      segundosRef.current = 0;
      timerRef.current = setInterval(() => {
        segundosRef.current += 1;
        setSegundos(segundosRef.current);
      }, 1000);
    } catch {
      setError(
        "No se pudo acceder al micrófono. Revisa los permisos del navegador o sube un archivo de audio."
      );
    }
  }

  function detenerGrabacion() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setGrabando(false);
  }

  function manejarArchivo(event) {
    setError("");
    const archivo = event.target.files?.[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("audio/")) {
      setError("El archivo seleccionado no es un audio válido.");
      return;
    }
    if (archivo.size > MAX_BYTES) {
      setError("El archivo supera el límite de 25 MB.");
      return;
    }

    limpiarUrl();
    const url = URL.createObjectURL(archivo);
    urlRef.current = url;

    const sonda = new Audio();
    sonda.preload = "metadata";
    sonda.src = url;
    sonda.onloadedmetadata = () => {
      const duracion = Math.round(sonda.duration) || 0;
      const datos = {
        url,
        blob: archivo,
        duracionSeg: duracion,
        nombre: archivo.name,
        origen: "archivo",
      };
      setAudio(datos);
      setSegundos(duracion);
      onAudioChange?.(datos);
    };
    sonda.onerror = () => {
      setError("No se pudo leer el archivo de audio seleccionado.");
      limpiarUrl();
    };
  }

  return (
    <div className="audio-recorder">
      {error && (
        <div className="notice notice--warning">
          <AlertCircle size={16} />
          <div>
            <strong>No se pudo preparar el audio</strong>
            {error}
          </div>
        </div>
      )}

      {!audio && !grabando && (
        <div className="audio-dropzone">
          <div className="audio-dropzone-icon">
            <AudioLines size={26} />
          </div>
          <strong>Graba o carga una muestra de audio</strong>
          <span>Formato de audio · máximo 25 MB · duración sugerida 30–90 s</span>
          <div className="audio-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={iniciarGrabacion}
              disabled={disabled}
            >
              <Mic size={17} />
              Grabar audio
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
            >
              <Upload size={17} />
              Subir archivo
            </button>
          </div>
          {!soportado && (
            <small className="audio-help">
              La grabación no está disponible en este navegador. Usa la opción de subir archivo.
            </small>
          )}
        </div>
      )}

      {grabando && (
        <div className="audio-recording">
          <div className="recording-pulse">
            <Mic size={22} />
          </div>
          <div className="recording-info">
            <strong>Grabando…</strong>
            <span>{formatDuracion(segundos)}</span>
          </div>
          <div className="recording-bars" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, indice) => (
              <span key={indice} style={{ animationDelay: `${indice * 0.07}s` }} />
            ))}
          </div>
          <button type="button" className="btn-danger" onClick={detenerGrabacion}>
            <Square size={15} />
            Detener
          </button>
        </div>
      )}

      {audio && !grabando && (
        <div className="audio-preview">
          <div className="audio-preview-head">
            <div className="audio-preview-title">
              <div className="audio-preview-icon">
                <AudioLines size={18} />
              </div>
              <div>
                <strong>{audio.nombre}</strong>
                <span>
                  {audio.origen === "grabacion" ? "Grabación" : "Archivo cargado"} ·{" "}
                  {formatDuracion(audio.duracionSeg)}
                </span>
              </div>
            </div>
            <div className="audio-preview-actions">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={reiniciar}
                disabled={disabled}
              >
                <RotateCcw size={15} />
                Reemplazar
              </button>
              <button
                type="button"
                className="btn-icon danger"
                onClick={reiniciar}
                disabled={disabled}
                aria-label="Quitar audio"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          <audio controls src={audio.url} className="audio-player">
            Tu navegador no soporta la reproducción de audio.
          </audio>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="sr-only"
        aria-label="Seleccionar archivo de audio"
        onChange={manejarArchivo}
        tabIndex={-1}
      />
    </div>
  );
}
