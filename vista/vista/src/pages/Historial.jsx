import { useMemo, useState } from "react";
import {
  BookOpenCheck,
  Download,
  Eye,
  Filter,
  History,
  Mic,
  Search,
  X,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Modal from "../components/Modal.jsx";
import ResultadosPanel from "../components/ResultadosPanel.jsx";
import { EstadoBadge, NivelBadge, TipoBadge } from "../components/Badge.jsx";
import { useApp } from "../context/AppContext.jsx";
import { NIVELES_RESULTADO } from "../data/mockData.js";
import { formatDuracion, formatFechaHora } from "../utils/format.js";
import { descargarCSV } from "../utils/export.js";
import "../styles/historial.css";

const FILTROS_VACIOS = {
  participanteId: "todos",
  tipo: "todos",
  desde: "",
  hasta: "",
  busqueda: "",
};

export default function Historial() {
  const { evaluaciones, participantes, obtenerParticipante, mostrarToast } = useApp();
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [evaluacionDetalle, setEvaluacionDetalle] = useState(null);

  function actualizarFiltro(event) {
    const { name, value } = event.target;
    setFiltros((actual) => ({ ...actual, [name]: value }));
  }

  function limpiarFiltros() {
    setFiltros(FILTROS_VACIOS);
  }

  const filtradas = useMemo(() => {
    const termino = filtros.busqueda.trim().toLowerCase();
    const desde = filtros.desde ? new Date(`${filtros.desde}T00:00:00`) : null;
    const hasta = filtros.hasta ? new Date(`${filtros.hasta}T23:59:59`) : null;

    return evaluaciones
      .filter((evaluacion) => {
        const participante = participantes.find((p) => p.id === evaluacion.participanteId);
        const coincideParticipante =
          filtros.participanteId === "todos" || evaluacion.participanteId === filtros.participanteId;
        const coincideTipo =
          filtros.tipo === "todos" ||
          evaluacion.tipo === filtros.tipo ||
          (evaluacion.tipo === "combinado" && ["habla", "lectura"].includes(filtros.tipo));
        const fecha = new Date(evaluacion.fecha);
        const coincideDesde = !desde || fecha >= desde;
        const coincideHasta = !hasta || fecha <= hasta;
        const coincideBusqueda =
          !termino ||
          evaluacion.codigo.toLowerCase().includes(termino) ||
          evaluacion.tarea.toLowerCase().includes(termino) ||
          participante?.nombre.toLowerCase().includes(termino);

        return (
          coincideParticipante &&
          coincideTipo &&
          coincideDesde &&
          coincideHasta &&
          coincideBusqueda
        );
      })
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }, [evaluaciones, participantes, filtros]);

  const totalHabla = filtradas.filter(
    (evaluacion) => evaluacion.tipo === "habla" || evaluacion.tipo === "combinado"
  ).length;
  const totalLectura = filtradas.filter(
    (evaluacion) => evaluacion.tipo === "lectura" || evaluacion.tipo === "combinado"
  ).length;
  const nivelDe = (evaluacion) =>
    evaluacion.tipo === "combinado"
      ? evaluacion.resultado?.habla?.nivel ?? "proceso"
      : evaluacion.resultado?.nivel;
  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(FILTROS_VACIOS);

  function exportar() {
    if (!filtradas.length) {
      mostrarToast("No hay evaluaciones para exportar con los filtros actuales.", "danger");
      return;
    }

    const filas = filtradas.map((evaluacion) => {
      const participante = obtenerParticipante(evaluacion.participanteId);
      return {
        Codigo: evaluacion.codigo,
        Participante: participante?.nombre ?? "Participante eliminado",
        Tipo:
          { habla: "Habla", lectura: "Lectura", combinado: "Integral" }[evaluacion.tipo] ?? "—",
        Tarea: evaluacion.tarea,
        Fecha: formatFechaHora(evaluacion.fecha),
        Duracion: formatDuracion(evaluacion.duracionSeg),
        Nivel: NIVELES_RESULTADO[nivelDe(evaluacion)]?.label ?? "—",
        Precision:
          evaluacion.resultado?.habla?.precision ?? evaluacion.resultado?.precision ?? "—",
        Velocidad:
          evaluacion.resultado?.lectura?.palabrasPorMinuto ??
          evaluacion.resultado?.palabrasPorMinuto ??
          "—",
        Estado: evaluacion.estado,
        Origen: "Demostracion",
      };
    });

    descargarCSV("historial-evaluaciones-demo.csv", filas);
    mostrarToast("Historial exportado en formato CSV.", "success");
  }

  return (
    <div className="page">
      <PageHeader
        tag="Registros"
        title="Historial de evaluaciones"
        subtitle="Consulta las evaluaciones guardadas en el backend, filtra por participante, fecha o tipo y revisa sus resultados."
        actions={
          <button type="button" className="btn-secondary" onClick={exportar}>
            <Download size={16} />
            Exportar CSV
          </button>
        }
      />

      <section className="card history-filters">
        <div className="history-filters-head">
          <h2>
            <Filter size={15} />
            Filtros
          </h2>
          {hayFiltros && (
            <button type="button" className="filter-clear" onClick={limpiarFiltros}>
              <X size={13} />
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="history-filters-grid">
          <div className="form-field">
            <label htmlFor="filtro-participante">Participante</label>
            <select
              id="filtro-participante"
              name="participanteId"
              value={filtros.participanteId}
              onChange={actualizarFiltro}
            >
              <option value="todos">Todos los participantes</option>
              {participantes.map((participante) => (
                <option key={participante.id} value={participante.id}>
                  {participante.codigo} · {participante.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filtro-tipo">Tipo de evaluación</label>
            <select
              id="filtro-tipo"
              name="tipo"
              value={filtros.tipo}
              onChange={actualizarFiltro}
            >
              <option value="todos">Todos los tipos</option>
              <option value="habla">Habla</option>
              <option value="lectura">Lectura</option>
              <option value="combinado">Integral</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filtro-desde">Desde</label>
            <input
              id="filtro-desde"
              name="desde"
              type="date"
              value={filtros.desde}
              onChange={actualizarFiltro}
            />
          </div>

          <div className="form-field">
            <label htmlFor="filtro-hasta">Hasta</label>
            <input
              id="filtro-hasta"
              name="hasta"
              type="date"
              value={filtros.hasta}
              onChange={actualizarFiltro}
            />
          </div>

          <div className="form-field history-search-field">
            <label htmlFor="filtro-busqueda">Buscar</label>
            <div className="search-box">
              <Search size={16} />
              <input
                id="filtro-busqueda"
                name="busqueda"
                type="text"
                placeholder="Código, tarea o nombre…"
                value={filtros.busqueda}
                onChange={actualizarFiltro}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="history-summary">
        <span>
          <strong>{filtradas.length}</strong> evaluación(es) encontrada(s)
        </span>
        <span className="history-summary-item">
          <Mic size={14} /> {totalHabla} de habla
        </span>
        <span className="history-summary-item">
          <BookOpenCheck size={14} /> {totalLectura} de lectura
        </span>
      </div>

      <section className="card history-table-card">
        <div className="table-responsive">
          <table className="data-table history-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Participante</th>
                <th>Tipo</th>
                <th>Tarea</th>
                <th>Fecha</th>
                <th>Duración</th>
                <th>Resultado</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((evaluacion) => {
                const participante = obtenerParticipante(evaluacion.participanteId);
                return (
                  <tr key={evaluacion.id}>
                    <td>
                      <span className="code-pill">{evaluacion.codigo}</span>
                    </td>
                    <td>
                      <strong className="history-participant">
                        {participante?.nombre ?? "Participante eliminado"}
                      </strong>
                    </td>
                    <td>
                      <TipoBadge tipo={evaluacion.tipo} />
                    </td>
                    <td className="history-task">{evaluacion.tarea}</td>
                    <td>{formatFechaHora(evaluacion.fecha)}</td>
                    <td>{formatDuracion(evaluacion.duracionSeg)}</td>
                    <td>
                      {evaluacion.resultado ? (
                        <NivelBadge nivel={nivelDe(evaluacion)} />
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <EstadoBadge estado={evaluacion.estado} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          title="Ver resultado"
                          onClick={() => setEvaluacionDetalle(evaluacion)}
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtradas.length === 0 && (
                <tr>
                  <td colSpan="9">
                    <div className="empty-state">
                      <History size={38} />
                      <strong>No hay evaluaciones que coincidan</strong>
                      <span>
                        {evaluaciones.length === 0
                          ? "Aún no se han registrado evaluaciones en el backend."
                          : "Ajusta los filtros o limpia la búsqueda para ver más resultados."}
                      </span>
                      {hayFiltros && (
                        <button type="button" className="btn-secondary btn-sm" onClick={limpiarFiltros}>
                          Limpiar filtros
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {evaluacionDetalle && (
        <Modal
          title="Resultado de la evaluación"
          subtitle="Detalle del registro seleccionado."
          size="lg"
          onClose={() => setEvaluacionDetalle(null)}
          footer={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setEvaluacionDetalle(null)}
            >
              Cerrar
            </button>
          }
        >
          <ResultadosPanel
            evaluacion={evaluacionDetalle}
            participante={obtenerParticipante(evaluacionDetalle.participanteId)}
            compacto
          />
        </Modal>
      )}
    </div>
  );
}
