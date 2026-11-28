import { useLocation } from "react-router-dom";
import { CalendarDays, Menu, Sparkles, UserRound } from "lucide-react";
import "../styles/layout.css";

const TITULOS = {
  "/": "Dashboard",
  "/participantes": "Participantes",
  "/evaluacion": "Evaluación",
  "/habla": "Evaluación",
  "/lectura": "Evaluación",
  "/historial": "Historial de evaluaciones",
  "/informes": "Informes",
  "/configuracion": "Configuración",
};

function formatearFechaActual() {
  return new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function Header({ onAbrirMenu }) {
  const { pathname } = useLocation();
  const titulo = TITULOS[pathname] ?? "Sistema de evaluación";

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="header-menu-btn"
          onClick={onAbrirMenu}
          aria-label="Abrir menú"
        >
          <Menu size={20} />
        </button>
        <div>
          <span className="header-eyebrow">Sistema de evaluación</span>
          <span className="header-title">{titulo}</span>
        </div>
      </div>

      <div className="header-right">
        <span className="header-date">
          <CalendarDays size={16} />
          {formatearFechaActual()}
        </span>

        <span className="header-demo" title="Resultados simulados: no hay un modelo clínico entrenado">
          <Sparkles size={14} />
          Modo demostración
        </span>

        <div className="header-user">
          <div className="header-avatar">
            <UserRound size={18} />
          </div>
          <div className="header-user-text">
            <strong>Profesional demo</strong>
            <span>Equipo de evaluación</span>
          </div>
        </div>
      </div>
    </header>
  );
}
