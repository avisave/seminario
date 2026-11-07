import { Link } from "react-router-dom";
import { UserRound, Users } from "lucide-react";
import "../styles/evaluaciones.css";

export default function ParticipanteSelect({ participantes, value, onChange, disabled = false }) {
  const seleccionado = participantes.find((participante) => participante.id === value);

  return (
    <div className="participant-select">
      {participantes.length === 0 ? (
        <div className="participant-select-empty">
          <Users size={22} />
          <div>
            <strong>No hay participantes registrados</strong>
            <p>Registra un participante antes de iniciar una evaluación.</p>
            <Link to="/participantes" className="btn-secondary btn-sm">
              Ir a Participantes
            </Link>
          </div>
        </div>
      ) : (
        <>
          <label htmlFor="participante-select" className="sr-only">
            Seleccionar participante
          </label>
          <select
            id="participante-select"
            className="select participant-select-input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled}
          >
            <option value="">Selecciona un participante…</option>
            {participantes.map((participante) => (
              <option key={participante.id} value={participante.id}>
                {participante.codigo} · {participante.nombre} · {participante.edad} años
              </option>
            ))}
          </select>

          {seleccionado && (
            <div className="participant-select-card">
              <div className="participant-select-avatar">
                <UserRound size={20} />
              </div>
              <div>
                <strong>{seleccionado.nombre}</strong>
                <span>
                  {seleccionado.codigo} · {seleccionado.edad} años ·{" "}
                  {seleccionado.curso || "Curso no especificado"}
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
