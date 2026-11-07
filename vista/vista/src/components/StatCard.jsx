import "../styles/components.css";

export default function StatCard({ icon: Icon, label, value, hint, tone = "cyan" }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card-top">
        <div className="stat-icon">
          <Icon size={21} />
        </div>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
      <div className="stat-value">{value}</div>
      <p className="stat-label">{label}</p>
    </article>
  );
}
