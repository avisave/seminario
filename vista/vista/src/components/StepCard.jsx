import "../styles/evaluaciones.css";

export default function StepCard({ numero, titulo, descripcion, children, bloqueado = false, completado = false }) {
  return (
    <section className={`eval-step ${bloqueado ? "eval-step--locked" : ""}`}>
      <div className="eval-step-head">
        <span className={`eval-step-number ${completado ? "eval-step-number--done" : ""}`}>
          {numero}
        </span>
        <div>
          <h2>{titulo}</h2>
          {descripcion && <p>{descripcion}</p>}
        </div>
      </div>
      <div className="eval-step-body">{children}</div>
    </section>
  );
}
