import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CONFIGURACION_INICIAL,
  EVALUACIONES_DEMO,
  PARTICIPANTES_DEMO,
} from "../data/mockData.js";
import { api } from "../api.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [participantes, setParticipantes] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [configuracion, setConfiguracion] = useState(CONFIGURACION_INICIAL);
  const [estadoBackend, setEstadoBackend] = useState("conectando");
  const [toasts, setToasts] = useState([]);

  const cerrarToast = useCallback((id) => {
    setToasts((actual) => actual.filter((toast) => toast.id !== id));
  }, []);

  const mostrarToast = useCallback((mensaje, tipo = "info") => {
    const id = crypto.randomUUID();
    setToasts((actual) => [...actual, { id, mensaje, tipo }]);
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        const [estado, participantesAPI, evaluacionesAPI, configuracionAPI] =
          await Promise.all([
            api.estado(),
            api.listarParticipantes(),
            api.listarEvaluaciones(),
            api.leerConfiguracion(),
          ]);
        if (!activo) return;
        setParticipantes(participantesAPI);
        setEvaluaciones(evaluacionesAPI);
        setConfiguracion(configuracionAPI);
        setEstadoBackend(
          estado.baseDatosEstado === "conectada" ? "conectado" : "base-desconectada"
        );
        if (estado.baseDatosEstado !== "conectada") {
          mostrarToast("El backend responde, pero no hay conexión con la base de datos.", "danger");
        }
      } catch (error) {
        if (!activo) return;
        setEstadoBackend("desconectado");
        mostrarToast(`No se pudo cargar la información del backend: ${error.message}`, "danger");
      }
    }

    cargarDatos();
    return () => {
      activo = false;
    };
  }, [mostrarToast]);

  useEffect(() => {
    if (!toasts.length) return undefined;
    const temporizador = setTimeout(() => {
      setToasts((actual) => actual.slice(1));
    }, 4200);
    return () => clearTimeout(temporizador);
  }, [toasts]);

  const agregarParticipante = useCallback(async (datos) => {
    const creado = await api.crearParticipante({
      ...datos,
      nombre: datos.nombre.trim(),
      curso: datos.curso?.trim() ?? "",
      edad: Number(datos.edad),
    });
    setParticipantes((actual) => [creado, ...actual]);
    return creado;
  }, []);

  const actualizarParticipante = useCallback(async (id, datos) => {
    const actualizado = await api.actualizarParticipante(id, {
      ...datos,
      nombre: datos.nombre.trim(),
      curso: datos.curso?.trim() ?? "",
      edad: Number(datos.edad),
    });
    setParticipantes((actual) =>
      actual.map((participante) => (participante.id === id ? actualizado : participante))
    );
    return actualizado;
  }, []);

  const eliminarParticipante = useCallback(async (id) => {
    await api.eliminarParticipante(id);
    setParticipantes((actual) => actual.filter((participante) => participante.id !== id));
    setEvaluaciones((actual) =>
      actual.filter((evaluacion) => evaluacion.participanteId !== id)
    );
  }, []);

  const agregarEvaluacion = useCallback(async (datos) => {
    const creada = await api.crearEvaluacion(datos);
    setEvaluaciones((actual) => [creada, ...actual]);
    return creada;
  }, []);

  const obtenerParticipante = useCallback(
    (id) => participantes.find((participante) => participante.id === id) ?? null,
    [participantes]
  );

  const actualizarConfiguracion = useCallback(async (cambios) => {
    const actualizada = await api.guardarConfiguracion(cambios);
    setConfiguracion(actualizada);
    return actualizada;
  }, []);

  const restablecerDatosDemo = useCallback(async () => {
    await api.restablecerDemo({
      participantes: PARTICIPANTES_DEMO,
      evaluaciones: EVALUACIONES_DEMO,
      configuracion: CONFIGURACION_INICIAL,
    });
    const [participantesAPI, evaluacionesAPI, configuracionAPI] = await Promise.all([
      api.listarParticipantes(),
      api.listarEvaluaciones(),
      api.leerConfiguracion(),
    ]);
    setParticipantes(participantesAPI);
    setEvaluaciones(evaluacionesAPI);
    setConfiguracion(configuracionAPI);
  }, []);

  const limpiarDatosSesion = useCallback(async () => {
    await api.limpiarDatos();
    setParticipantes([]);
    setEvaluaciones([]);
  }, []);

  const value = useMemo(
    () => ({
      participantes,
      evaluaciones,
      configuracion,
      estadoBackend,
      toasts,
      mostrarToast,
      cerrarToast,
      agregarParticipante,
      actualizarParticipante,
      eliminarParticipante,
      agregarEvaluacion,
      analizarMuestra: api.analizar,
      obtenerParticipante,
      actualizarConfiguracion,
      restablecerDatosDemo,
      limpiarDatosSesion,
    }),
    [
      participantes,
      evaluaciones,
      configuracion,
      estadoBackend,
      toasts,
      mostrarToast,
      cerrarToast,
      agregarParticipante,
      actualizarParticipante,
      eliminarParticipante,
      agregarEvaluacion,
      obtenerParticipante,
      actualizarConfiguracion,
      restablecerDatosDemo,
      limpiarDatosSesion,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const contexto = useContext(AppContext);
  if (!contexto) {
    throw new Error("useApp debe utilizarse dentro de AppProvider");
  }
  return contexto;
}
