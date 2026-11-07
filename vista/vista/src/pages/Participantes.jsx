import { useMemo, useState } from "react";
import {
  ClipboardList,
  Eye,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { NivelBadge, TipoBadge } from "../components/Badge.jsx";
import { formatFecha, formatFechaHora } from "../utils/format.js";
import "../styles/participantes.css";

const FORMULARIO_VACIO = {
  nombre: "",
  edad: "",
  curso: "",
  observaciones: "",
};

export default function Participantes() {
  const {
    participantes,
    evaluaciones,
    agregarParticipante,
    actualizarParticipante,
    eliminarParticipante,
    mostrarToast,
  } = useApp();

  const [busqueda, setBusqueda] = useState("");
  const [cursoFiltro, setCursoFiltro] = useState("todos");
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [modoFormulario, setModoFormulario] = useState(null); // "crear" | "editar"
  const [participanteEditando, setParticipanteEditando] = useState(null);
  const [participanteDetalle, setParticipanteDetalle] = useState(null);
  const [participanteAEliminar, setParticipanteAEliminar] = useState(null);

  const cursos = useMemo(
    () => [...new Set(participantes.map((p) => p.curso).filter(Boolean))].sort(),
    [participantes]
  );

  const participantesFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return participantes.filter((participante) => {
      const coincideBusqueda =
        !termino ||
        participante.nombre.toLowerCase().includes(termino) ||
        participante.codigo.toLowerCase().includes(termino);
      const coincideCurso = cursoFiltro === "todos" || participante.curso === cursoFiltro;
      return coincideBusqueda && coincideCurso;
    });
  }, [participantes, busqueda, cursoFiltro]);

  function abrirCreacion() {
    setFormulario(FORMULARIO_VACIO);
    setParticipanteEditando(null);
    setModoFormulario("crear");
  }

  function abrirEdicion(participante) {
    setFormulario({
      nombre: participante.nombre,
      edad: String(participante.edad),
      curso: participante.curso ?? "",
      observaciones: participante.observaciones ?? "",
    });
    setParticipanteEditando(participante);
    setModoFormulario("editar");
    setParticipanteDetalle(null);
  }

  function cerrarFormulario() {
    setModoFormulario(null);
    setParticipanteEditando(null);
    setFormulario(FORMULARIO_VACIO);
  }

  function actualizarCampo(event) {
    const { name, value } = event.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  async function guardarParticipante(event) {
    event.preventDefault();

    const datos = {
      nombre: formulario.nombre,
      edad: formulario.edad,
      curso: formulario.curso,
      observaciones: formulario.observaciones.trim(),
    };

    try {
      if (modoFormulario === "editar" && participanteEditando) {
        await actualizarParticipante(participanteEditando.id, datos);
        mostrarToast("Participante actualizado correctamente.", "success");
      } else {
        await agregarParticipante(datos);
        mostrarToast("Participante registrado correctamente.", "success");
      }
      cerrarFormulario();
    } catch (error) {
      mostrarToast(`No se pudo guardar el participante: ${error.message}`, "danger");
    }
  }

  async function confirmarEliminacion() {
    if (!participanteAEliminar) return;
    try {
      await eliminarParticipante(participanteAEliminar.id);
      mostrarToast("Participante eliminado junto con sus evaluaciones.", "success");
      setParticipanteAEliminar(null);
      setParticipanteDetalle(null);
    } catch (error) {
      mostrarToast(`No se pudo eliminar el participante: ${error.message}`, "danger");
    }
  }

  const evaluacionesDelDetalle = participanteDetalle
    ? evaluaciones.filter((evaluacion) => evaluacion.participanteId === participanteDetalle.id)
    : [];

  return (
    <div className="page participantes-page">
      <div className="participantes-heading">
        <div>
          <span className="section-tag">Gestión</span>
          <h1>Participantes</h1>
          <p>Registra, consulta y administra los participantes del sistema.</p>
        </div>

        <button type="button" className="btn-primary" onClick={abrirCreacion}>
          <UserPlus size={18} />
          Nuevo participante
        </button>
      </div>

      <div className="participantes-summaries">
        <div className="participantes-summary">
          <div className="summary-icon">
            <Users size={24} />
          </div>
          <div>
            <span>Total de participantes</span>
            <strong className="summary-value">{participantes.length}</strong>
          </div>
        </div>

        <div className="participantes-summary">
          <div className="summary-icon summary-icon--yellow">
            <ClipboardList size={24} />
          </div>
          <div>
            <span>Evaluaciones asociadas</span>
            <strong className="summary-value">{evaluaciones.length}</strong>
          </div>
        </div>
      </div>

      <section className="participantes-table-card">
        <div className="table-toolbar">
          <div>
            <h2>Listado de participantes</h2>
            <p>Consulta los registros guardados en el backend.</p>
          </div>

          <div className="toolbar-filters">
            <div className="participant-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Buscar por nombre o código…"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                aria-label="Buscar participante"
              />
            </div>

            <select
              className="select toolbar-select"
              value={cursoFiltro}
              onChange={(event) => setCursoFiltro(event.target.value)}
              aria-label="Filtrar por curso"
            >
              <option value="todos">Todos los cursos</option>
              {cursos.map((curso) => (
                <option key={curso} value={curso}>
                  {curso}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="participants-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Participante</th>
                <th>Edad</th>
                <th>Curso</th>
                <th>Fecha de registro</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {participantesFiltrados.map((participante) => (
                <tr key={participante.id}>
                  <td>
                    <span className="participant-code">{participante.codigo}</span>
                  </td>

                  <td>
                    <div className="participant-name">
                      <div className="participant-avatar">
                        <UserRound size={17} />
                      </div>
                      <strong>{participante.nombre}</strong>
                    </div>
                  </td>

                  <td>{participante.edad} años</td>
                  <td>{participante.curso || "No especificado"}</td>
                  <td>{formatFecha(participante.fechaRegistro)}</td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        title="Ver participante"
                        onClick={() => setParticipanteDetalle(participante)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Editar participante"
                        onClick={() => abrirEdicion(participante)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Eliminar participante"
                        className="delete-action"
                        onClick={() => setParticipanteAEliminar(participante)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {participantesFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="participants-empty">
                      <Users size={38} />
                      <strong>
                        {participantes.length === 0
                          ? "Todavía no hay participantes"
                          : "No se encontraron participantes"}
                      </strong>
                      <span>
                        {participantes.length === 0
                          ? "Selecciona “Nuevo participante” para comenzar."
                          : "Prueba con otro nombre, código o curso."}
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modoFormulario && (
        <Modal
          title={modoFormulario === "editar" ? "Editar participante" : "Nuevo participante"}
          subtitle={
            modoFormulario === "editar"
              ? "Actualiza los datos del participante seleccionado."
              : "Ingresa los datos básicos del participante."
          }
          onClose={cerrarFormulario}
          footer={
            <>
              <button type="button" className="btn-secondary" onClick={cerrarFormulario}>
                Cancelar
              </button>
              <button type="submit" form="participante-form" className="btn-primary">
                {modoFormulario === "editar" ? <Pencil size={16} /> : <UserPlus size={17} />}
                {modoFormulario === "editar" ? "Guardar cambios" : "Registrar participante"}
              </button>
            </>
          }
        >
          <form id="participante-form" onSubmit={guardarParticipante}>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="nombre">Nombre del participante</label>
                <input
                  id="nombre"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={actualizarCampo}
                  placeholder="Nombre y apellido"
                  maxLength={100}
                  required
                  autoFocus
                />
              </div>

              <div className="form-field">
                <label htmlFor="edad">Edad</label>
                <input
                  id="edad"
                  name="edad"
                  type="number"
                  min="3"
                  max="18"
                  value={formulario.edad}
                  onChange={actualizarCampo}
                  placeholder="Entre 3 y 18 años"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="curso">
                  Curso o nivel <span className="optional">(opcional)</span>
                </label>
                <input
                  id="curso"
                  name="curso"
                  value={formulario.curso}
                  onChange={actualizarCampo}
                  placeholder="Ej. 2° básico"
                  maxLength={50}
                />
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="observaciones">
                  Observaciones <span className="optional">(opcional)</span>
                </label>
                <textarea
                  id="observaciones"
                  name="observaciones"
                  value={formulario.observaciones}
                  onChange={actualizarCampo}
                  placeholder="Información de contexto relevante para el seguimiento."
                  maxLength={300}
                />
                <small>No ingreses datos clínicos sensibles. Máximo 300 caracteres.</small>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {participanteDetalle && (
        <Modal
          title="Detalle del participante"
          subtitle="Información del registro y sus evaluaciones."
          onClose={() => setParticipanteDetalle(null)}
          footer={
            <>
              <button
                type="button"
                className="btn-danger btn-sm"
                onClick={() => setParticipanteAEliminar(participanteDetalle)}
              >
                <Trash2 size={15} />
                Eliminar
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setParticipanteDetalle(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => abrirEdicion(participanteDetalle)}
              >
                <Pencil size={15} />
                Editar
              </button>
            </>
          }
        >
          <div className="participant-detail">
            <p>
              <strong>Código:</strong> {participanteDetalle.codigo}
            </p>
            <p>
              <strong>Nombre:</strong> {participanteDetalle.nombre}
            </p>
            <p>
              <strong>Edad:</strong> {participanteDetalle.edad} años
            </p>
            <p>
              <strong>Curso:</strong> {participanteDetalle.curso || "No especificado"}
            </p>
            <p>
              <strong>Registro:</strong> {formatFecha(participanteDetalle.fechaRegistro)}
            </p>
            <p>
              <strong>Observaciones:</strong>{" "}
              {participanteDetalle.observaciones || "Sin observaciones registradas."}
            </p>
          </div>

          <div className="detail-evaluaciones">
            <h3>Evaluaciones asociadas ({evaluacionesDelDetalle.length})</h3>
            {evaluacionesDelDetalle.length === 0 ? (
              <p className="muted text-sm">Este participante aún no tiene evaluaciones.</p>
            ) : (
              <ul className="detail-evaluaciones-list">
                {evaluacionesDelDetalle.slice(0, 5).map((evaluacion) => (
                  <li key={evaluacion.id}>
                    <div>
                      <strong>{evaluacion.tarea}</strong>
                      <span>{formatFechaHora(evaluacion.fecha)}</span>
                    </div>
                    <div className="detail-evaluaciones-badges">
                      <TipoBadge tipo={evaluacion.tipo} />
                      {evaluacion.resultado && <NivelBadge nivel={evaluacion.resultado.nivel} />}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Modal>
      )}

      {participanteAEliminar && (
        <ConfirmDialog
          title="Eliminar participante"
          message={`¿Confirmas la eliminación de ${participanteAEliminar.nombre} (${participanteAEliminar.codigo})? También se eliminarán sus evaluaciones asociadas de la base de datos. Esta acción no se puede deshacer.`}
          confirmText="Eliminar participante"
          onConfirm={confirmarEliminacion}
          onCancel={() => setParticipanteAEliminar(null)}
        />
      )}

      <p className="privacy-note">
        <ShieldCheck size={13} /> Los registros se guardan en la base de datos configurada del backend
        y no se guarda en el navegador.
      </p>
    </div>
  );
}
