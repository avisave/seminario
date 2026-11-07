export default function PageHeader({ tag, title, subtitle, actions }) {
  return (
    <div className="page-heading">
      <div>
        {tag && <span className="section-tag">{tag}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  );
}
