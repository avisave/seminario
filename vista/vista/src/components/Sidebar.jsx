import { NavLink } from "react-router-dom";
import {
  AudioLines,
  BookOpenCheck,
  FileBarChart,
  History,
  LayoutDashboard,
  Mic,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import "../styles/layout.css";

const NAV_PRINCIPAL = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/participantes", label: "Participantes", icon: Users },
  { to: "/habla", label: "Evaluación del habla", icon: Mic },
  { to: "/lectura", label: "Evaluación de lectura", icon: BookOpenCheck },
  { to: "/historial", label: "Historial", icon: History },
  { to: "/informes", label: "Informes", icon: FileBarChart },
];

const NAV_SISTEMA = [{ to: "/configuracion", label: "Configuración", icon: Settings }];

export default function Sidebar({ abierto = false, onCerrar }) {
  return (
    <>
      <aside className={`sidebar ${abierto ? "sidebar--abierto" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <AudioLines size={22} />
          </div>
          <div className="brand-text">
            <strong>Habla &amp; Lectura</strong>
            <span>Apoyo a la evaluación</span>
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={onCerrar}
            aria-label="Cerrar menú"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Navegación principal">
          <p className="nav-group-label">Principal</p>
          {NAV_PRINCIPAL.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item ${isActive ? "nav-item--active" : ""}`}
              onClick={onCerrar}
              title={label}
            >
              <span className="nav-icon">
                <Icon size={18} />
              </span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}

          <p className="nav-group-label nav-group-label--spaced">Sistema</p>
          {NAV_SISTEMA.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? "nav-item--active" : ""}`}
              onClick={onCerrar}
              title={label}
            >
              <span className="nav-icon">
                <Icon size={18} />
              </span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>


      </aside>

      {abierto && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={onCerrar}
          aria-label="Cerrar menú"
        />
      )}
    </>
  );
}
