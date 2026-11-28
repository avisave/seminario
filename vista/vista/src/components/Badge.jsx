import { NIVELES_RESULTADO, ESTADOS_EVALUACION } from "../data/mockData.js";

const TONOS = {
  cyan: "badge--cyan",
  yellow: "badge--yellow",
  success: "badge--success",
  danger: "badge--danger",
  neutral: "badge--neutral",
  primary: "badge--primary",
};

export default function Badge({ tone = "cyan", children, icon: Icon }) {
  return (
    <span className={`badge ${TONOS[tone] ?? TONOS.cyan}`}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

export function NivelBadge({ nivel }) {
  const info = NIVELES_RESULTADO[nivel] ?? NIVELES_RESULTADO.proceso;
  return <Badge tone={info.tone}>{info.label}</Badge>;
}

export function EstadoBadge({ estado }) {
  const info = ESTADOS_EVALUACION[estado] ?? ESTADOS_EVALUACION.revision;
  return <Badge tone={info.tone}>{info.label}</Badge>;
}

export function TipoBadge({ tipo }) {
  const info = {
    habla: { label: "Habla", tone: "cyan" },
    lectura: { label: "Lectura", tone: "yellow" },
    combinado: { label: "Integral", tone: "primary" },
  }[tipo] ?? { label: "Evaluación", tone: "neutral" };
  return <Badge tone={info.tone}>{info.label}</Badge>;
}
