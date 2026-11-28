import { useEffect, useState } from "react";
import {
  Bell,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  Info,
  Languages,
  Mail,
  RotateCcw,
  Save,
  Server,
  Settings,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { useApp } from "../context/AppContext.jsx";
import { CONFIGURACION_INICIAL } from "../data/mockData.js";
import "../styles/configuracion.css";

const INFO_SISTEMA = [
  { etiqueta: "Versión del frontend", valor: "1.0.0", icon: Settings },
  { etiqueta: "Tecnologías", valor: "React + Vite + React Router", icon: Cpu },
  { etiqueta: "Backend", icon: Server, estado: "backend" },
  { etiqueta: "Almacenamiento", valor: "PostgreSQL + MongoDB (audios)", icon: Database },
  { etiqueta: "Análisis", valor: "Habla y lectura (simulados)", icon: ShieldCheck },
];

export default function Configuracion() {
  const {
    configuracion,
    estadoBackend,
    actualizarConfiguracion,
    limpiarDatosSesion,
    restablecerDatosDemo,
    mostrarToast,
  } = useApp();

  const [formulario, setFormulario] = useState(configuracion);
  const [confirmacion, setConfirmacion] = useState(null);

  useEffect(() => {
    setFormulario(configuracion);
  }, [configuracion]);

  function actualizarCampo(event) {
    const { name, value, type, checked } = event.target;
    setFormulario((actual) => ({
      ...actual,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function guardarPreferencias(event) {
    event.preventDefault();
    try {
      await actualizarConfiguracion(formulario);
      mostrarToast("Preferencias guardadas en el backend.", "success");
    } catch (error) {
      mostrarToast(`No se pudieron guardar las preferencias: ${error.message}`, "danger");
    }
  }

  function restablecerFormulario() {
    setFormulario(configuracion);
    mostrarToast("Cambios descartados.", "info");
  }

  async function ejecutarConfirmacion() {
    try {
      if (confirmacion === "limpiar") {
        await limpiarDatosSesion();
        mostrarToast("Se eliminaron los datos guardados.", "success");
      }
      if (confirmacion === "restablecer") {
        await restablecerDatosDemo();
        setFormulario(CONFIGURACION_INICIAL);
        mostrarToast("Se restablecieron los datos de demostración.", "success");
      }
      setConfirmacion(null);
    } catch (error) {
      mostrarToast(`No se pudo completar la operación: ${error.message}`, "danger");
    }
  }

  const estadoBackendTexto = {
    conectando: "Conectando…",
    conectado: "Conectado",
    "base-desconectada": "Base de datos desconectada",
    desconectado: "Sin conexión",
  }[estadoBackend];

  return (
    <div className="page">
      <PageHeader
        tag="Sistema"
        title="Configuración"
        subtitle="Ajusta las preferencias generales y revisa el estado de integración del sistema."
      />

      <div className="configuracion-layout">
        <div className="configuracion-main">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>
                  <Settings size={15} /> Preferencias generales
                </h2>
                <p>Estos datos se usan para identificar los informes de la sesión.</p>
              </div>
            </div>

            <form className="card-body" onSubmit={guardarPreferencias}>
              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label htmlFor="institucion">
                    <Building2 size={13} /> Institución
                  </label>
                  <input
                    id="institucion"
                    name="institucion"
                    value={formulario.institucion}
                    onChange={actualizarCampo}
                    maxLength={120}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profesional">
                    <UserCog size={13} /> Profesional responsable
                  </label>
                  <input
                    id="profesional"
                    name="profesional"
                    value={formulario.profesional}
                    onChange={actualizarCampo}
                    maxLength={120}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="correo">
                    <Mail size={13} /> Correo de contacto
                  </label>
                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    value={formulario.correo}
                    onChange={actualizarCampo}
                    maxLength={120}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="idioma">
                    <Languages size={13} /> Idioma de la interfaz
                  </label>
                  <select
                    id="idioma"
                    name="idioma"
                    value={formulario.idioma}
                    onChange={actualizarCampo}
                  >
                    <option value="es-CL">Español (Chile)</option>
                    <option value="es-ES">Español (España)</option>
                    <option value="es-MX">Español (México)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="umbralAlerta">Umbral de alerta visible</label>
                  <select
                    id="umbralAlerta"
                    name="umbralAlerta"
                    value={formulario.umbralAlerta}
                    onChange={actualizarCampo}
                  >
                    <option value="leve">Mostrar alertas leves y graves</option>
                    <option value="revisar">Mostrar solo alertas graves</option>
                  </select>
                  <small>Preferencia visual; no modifica resultados.</small>
                </div>

                <div className="form-field form-field--full">
                  <div className="checkbox-row">
                    <input
                      id="notificaciones"
                      name="notificaciones"
                      type="checkbox"
                      checked={formulario.notificaciones}
                      onChange={actualizarCampo}
                    />
                    <label htmlFor="notificaciones" className="checkbox-label">
                      <strong>
                        <Bell size={13} /> Notificaciones de la sesión
                      </strong>
                      <span>Mostrar avisos al guardar evaluaciones y participantes.</span>
                    </label>
                  </div>

                  <div className="checkbox-row">
                    <input
                      id="mostrarConfianza"
                      name="mostrarConfianza"
                      type="checkbox"
                      checked={formulario.mostrarConfianza}
                      onChange={actualizarCampo}
                    />
                    <label htmlFor="mostrarConfianza" className="checkbox-label">
                      <strong>
                        <ShieldCheck size={13} /> Mostrar nivel de confianza del modelo
                      </strong>
                      <span>
                        Se habilitará cuando el backend entregue este indicador. En modo demo no se
                        muestra.
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="configuracion-actions">
                <button type="button" className="btn-ghost" onClick={restablecerFormulario}>
                  <RotateCcw size={15} />
                  Descartar cambios
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} />
                  Guardar preferencias
                </button>
              </div>
            </form>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>
                  <Database size={15} /> Datos almacenados
                </h2>
                <p>Gestión de los registros almacenados en el backend.</p>
              </div>
            </div>
            <div className="card-body configuracion-data">
              <div className="notice notice--warning">
                <Info size={16} />
                <div>
                  <strong>Datos persistentes en el servidor</strong>
                  Participantes, evaluaciones y preferencias se guardan en PostgreSQL. Las muestras
                  de audio se almacenan en MongoDB GridFS; no se usan servicios externos.
                </div>
              </div>

              <div className="configuracion-data-actions">
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => setConfirmacion("limpiar")}
                >
                  <Trash2 size={16} />
                  Limpiar datos del backend
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConfirmacion("restablecer")}
                >
                  <RotateCcw size={16} />
                  Restablecer datos de demostración
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="configuracion-side">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>
                  <Server size={15} /> Información del sistema
                </h2>
                <p>Estado actual de la aplicación.</p>
              </div>
            </div>
            <ul className="system-info">
              {INFO_SISTEMA.map(({ etiqueta, valor, icon: Icono, estado }) => (
                <li key={etiqueta}>
                  <span className="system-info-icon">
                    <Icono size={15} />
                  </span>
                  <div>
                    <span>{etiqueta}</span>
                    <strong>{estado === "backend" ? estadoBackendTexto : valor}</strong>
                  </div>
                  {estado === "backend" && estadoBackend === "conectado" && (
                    <CheckCircle2 size={15} className="system-ok" />
                  )}
                  {estado === "backend" && estadoBackend !== "conectado" && (
                    <span className="badge badge--yellow">Estado</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>
                  <ShieldCheck size={15} /> Privacidad y alcance
                </h2>
              </div>
            </div>
            <div className="card-body">
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={14} />
                  Herramienta de apoyo, no un diagnóstico médico.
                </li>
                <li>
                  <CheckCircle2 size={14} />
                  Los registros se guardan en la base de datos configurada; requiere control de acceso.
                </li>
                <li>
                  <CheckCircle2 size={14} />
                  Las muestras de audio se guardan en MongoDB, sin servicios externos.
                </li>
                <li>
                  <CheckCircle2 size={14} />
                  Los resultados actuales son simulados.
                </li>
              </ul>
            </div>
          </section>

          <section className="configuracion-version">
            <span>Sistema de evaluación del habla y lectura</span>
            <strong>Versión 1.0.0 · Modo demostración</strong>
          </section>
        </aside>
      </div>

      {confirmacion === "limpiar" && (
        <ConfirmDialog
          title="Limpiar datos del backend"
          message="Se eliminarán permanentemente todos los participantes y evaluaciones de la base de datos configurada. Las preferencias se mantendrán. Esta acción no se puede deshacer."
          confirmText="Sí, limpiar datos"
          onConfirm={ejecutarConfirmacion}
          onCancel={() => setConfirmacion(null)}
        />
      )}

      {confirmacion === "restablecer" && (
        <ConfirmDialog
          title="Restablecer datos de demostración"
          message="Se reemplazarán los registros actuales del backend por el conjunto ficticio de demostración y se restaurarán las preferencias iniciales. Esta acción no se puede deshacer."
          confirmText="Restablecer datos"
          tone="primary"
          onConfirm={ejecutarConfirmacion}
          onCancel={() => setConfirmacion(null)}
        />
      )}
    </div>
  );
}
