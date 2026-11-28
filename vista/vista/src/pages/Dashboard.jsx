import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  ClipboardList,
  FileBarChart,
  Mic,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { NivelBadge, TipoBadge } from "../components/Badge.jsx";
import { DonutChart } from "../components/Charts.jsx";
import { formatFechaHora } from "../utils/format.js";
import "../styles/dashboard.css";

const ACCESOS = [
  {
    to: "/participantes",
    icon: UserPlus,
    titulo: "Registrar participante",
    texto: "Agrega un nuevo participante al sistema.",
  },
  {
    to: "/evaluacion",
    icon: ClipboardList,
    titulo: "Realizar evaluación",
    texto: "Una prueba integral de habla y lectura.",
  },
  {
    to: "/informes",
    icon: FileBarChart,
    titulo: "Revisar informes",
    texto: "Consulta resúmenes y exporta datos.",
  },
];

export default function Dashboard() {
  const { participantes, evaluaciones, obtenerParticipante } = useApp();

  const totalHabla = evaluaciones.filter(
    (evaluacion) => evaluacion.tipo === "habla" || evaluacion.tipo === "combinado"
  ).length;
  const totalLectura = evaluaciones.filter(
    (evaluacion) => evaluacion.tipo === "lectura" || evaluacion.tipo === "combinado"
  ).length;
  const nivelDe = (evaluacion) =>
    evaluacion.tipo === "combinado"
      ? evaluacion.resultado?.habla?.nivel ?? "proceso"
      : evaluacion.resultado?.nivel;
  const porRevisar = evaluaciones.filter((evaluacion) => nivelDe(evaluacion) === "revisar").length;

  const recientes = [...evaluaciones]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 6);

  return (
    <div className="page dashboard">
      <PageHeader
        tag="Resumen general"
        title="Dashboard"
        subtitle="Vista general de participantes y evaluaciones registradas en el backend."
        actions={
          <Link to="/evaluacion" className="btn-primary">
            <ClipboardList size={17} />
            Ir a evaluación
          </Link>
        }
      />

      <div className="notice notice--info">
        <ClipboardList size={16} />
        <div>
          <strong>Datos conectados al backend</strong>
          Participantes, evaluaciones e informes se cargan desde el servidor. Los análisis de habla
          y lectura siguen siendo simulados.
        </div>
      </div>

      <section className="stats-grid" aria-label="Indicadores generales">
        <StatCard
          icon={Users}
          label="Total de participantes"
          value={participantes.length}
          hint="Registrados"
          tone="primary"
        />
        <StatCard
          icon={ClipboardList}
          label="Total de evaluaciones"
          value={evaluaciones.length}
          hint="En la sesión"
          tone="cyan"
        />
        <StatCard
          icon={Mic}
          label="Evaluaciones de habla"
          value={totalHabla}
          hint="Análisis de voz"
          tone="success"
        />
        <StatCard
          icon={BookOpenCheck}
          label="Evaluaciones de lectura"
          value={totalLectura}
          hint="Fluidez lectora"
          tone="yellow"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card dashboard-activity">
          <div className="card-head">
            <div>
              <h2>Actividad reciente</h2>
              <p>Últimas evaluaciones registradas en el sistema.</p>
            </div>
            <Link to="/historial" className="card-link">
              Ver historial <ArrowRight size={14} />
            </Link>
          </div>

          <div className="activity-list">
            {recientes.length === 0 && (
              <div className="empty-state">
                <ClipboardList size={34} />
                <strong>Sin actividad todavía</strong>
                <span>Registra una evaluación para verla aquí.</span>
              </div>
            )}

            {recientes.map((evaluacion) => {
              const participante = obtenerParticipante(evaluacion.participanteId);
              const Icono =
                evaluacion.tipo === "habla"
                  ? Mic
                  : evaluacion.tipo === "lectura"
                    ? BookOpenCheck
                    : ClipboardList;
              return (
                <Link
                  to="/historial"
                  key={evaluacion.id}
                  className="activity-item"
                  title="Ver en el historial"
                >
                  <span className={`activity-icon activity-icon--${evaluacion.tipo}`}>
                    <Icono size={17} />
                  </span>
                  <div className="activity-text">
                    <strong>
                      {evaluacion.tipo === "combinado"
                        ? "Evaluación integral"
                        : `Evaluación de ${evaluacion.tipo}`}{" "}
                      · {participante?.nombre ?? "Participante eliminado"}
                    </strong>
                    <span>
                      {evaluacion.tarea} · {formatFechaHora(evaluacion.fecha)}
                    </span>
                  </div>
                  <div className="activity-badges">
                    <TipoBadge tipo={evaluacion.tipo} />
                    {evaluacion.resultado && <NivelBadge nivel={nivelDe(evaluacion)} />}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="dashboard-side">
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Accesos rápidos</h2>
                <p>Atajos a las tareas más frecuentes.</p>
              </div>
            </div>
            <div className="quick-grid">
              {ACCESOS.map(({ to, icon: Icono, titulo, texto }) => (
                <Link to={to} key={to} className="quick-card">
                  <span className="quick-icon">
                    <Icono size={19} />
                  </span>
                  <strong>{titulo}</strong>
                  <span>{texto}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Evaluaciones por tipo</h2>
                <p>Distribución del total registrado.</p>
              </div>
            </div>
            <div className="card-body">
              <DonutChart
                data={[
                  { label: "Habla", value: totalHabla, color: "#20c5d5" },
                  { label: "Lectura", value: totalLectura, color: "#f2c94c" },
                ]}
                centerLabel="Evaluaciones"
              />
            </div>
          </section>

          <section className="card review-card">
            <div className="review-icon">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h2>Resultados para revisar</h2>
              <p>
                {porRevisar > 0
                  ? `${porRevisar} evaluación(es) de la muestra presentan alertas que conviene revisar con un profesional.`
                  : "No hay evaluaciones marcadas con alertas en la muestra actual."}
              </p>
              <Link to="/historial" className="card-link">
                Revisar historial <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
