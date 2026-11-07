import "../styles/components.css";

/* Gráficos SVG livianos, sin dependencias externas. */

export function DonutChart({ data, total, centerLabel = "Total" }) {
  const suma = total ?? data.reduce((acc, item) => acc + item.value, 0);
  const radio = 54;
  const circunferencia = 2 * Math.PI * radio;
  let acumulado = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut" role="img" aria-label="Distribución por tipo">
        <circle
          cx="70"
          cy="70"
          r={radio}
          fill="none"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="16"
        />
        {suma > 0 &&
          data.map((item) => {
            const fraccion = item.value / suma;
            const dash = fraccion * circunferencia;
            const offset = -acumulado * circunferencia;
            acumulado += fraccion;
            return (
              <circle
                key={item.label}
                cx="70"
                cy="70"
                r={radio}
                fill="none"
                stroke={item.color}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circunferencia - dash}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
                transform="rotate(-90 70 70)"
              />
            );
          })}
        <text x="70" y="66" textAnchor="middle" className="donut-value">
          {suma}
        </text>
        <text x="70" y="84" textAnchor="middle" className="donut-label">
          {centerLabel}
        </text>
      </svg>
      <ul className="chart-legend">
        {data.map((item) => (
          <li key={item.label}>
            <span className="legend-dot" style={{ background: item.color }} />
            <span className="legend-label">{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarChart({ data, suffix = "" }) {
  const maximo = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-row" key={item.label}>
          <span className="bar-label">{item.label}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{
                width: `${Math.max(4, (item.value / maximo) * 100)}%`,
                background: item.color ?? "var(--cyan)",
              }}
            />
          </div>
          <strong className="bar-value">
            {item.value}
            {suffix}
          </strong>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ points, color = "#20c5d5", suffix = "" }) {
  const ancho = 620;
  const alto = 210;
  const margen = { top: 18, right: 16, bottom: 30, left: 34 };
  const maximo = Math.max(...points.map((punto) => punto.value), 1);
  const minimo = 0;
  const anchoUtil = ancho - margen.left - margen.right;
  const altoUtil = alto - margen.top - margen.bottom;

  const coordenadas = points.map((punto, indice) => {
    const x =
      margen.left + (points.length === 1 ? anchoUtil / 2 : (indice / (points.length - 1)) * anchoUtil);
    const y =
      margen.top + altoUtil - ((punto.value - minimo) / (maximo - minimo || 1)) * altoUtil;
    return { ...punto, x, y };
  });

  const linea = coordenadas.map((punto) => `${punto.x},${punto.y}`).join(" ");
  const area = `${margen.left},${margen.top + altoUtil} ${linea} ${
    margen.left + anchoUtil
  },${margen.top + altoUtil}`;

  const divisiones = 4;

  return (
    <div className="trend-chart">
      <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label="Tendencia de evaluaciones">
        {Array.from({ length: divisiones + 1 }).map((_, indice) => {
          const y = margen.top + (indice / divisiones) * altoUtil;
          const valor = Math.round(maximo - (indice / divisiones) * maximo);
          return (
            <g key={indice}>
              <line
                x1={margen.left}
                x2={ancho - margen.right}
                y1={y}
                y2={y}
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="1"
              />
              <text x={margen.left - 8} y={y + 4} textAnchor="end" className="chart-axis-label">
                {valor}
              </text>
            </g>
          );
        })}

        <polygon points={area} fill={color} opacity="0.09" />
        <polyline
          points={linea}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {coordenadas.map((punto) => (
          <g key={punto.label}>
            <circle cx={punto.x} cy={punto.y} r="4" fill="#0a2530" stroke={color} strokeWidth="2.5" />
            <text x={punto.x} y={alto - 8} textAnchor="middle" className="chart-axis-label">
              {punto.label}
            </text>
            <title>{`${punto.label}: ${punto.value}${suffix}`}</title>
          </g>
        ))}
      </svg>
    </div>
  );
}
