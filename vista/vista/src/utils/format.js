/* Utilidades de formato para fechas, números y duraciones. */

const locale = "es-CL";

export function formatFecha(iso, opciones = {}) {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opciones,
  });
}

export function formatFechaHora(iso) {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuracion(segundos) {
  const total = Math.max(0, Math.round(Number(segundos) || 0));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

export function formatNumero(valor, decimales = 0) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "—";
  return numero.toLocaleString(locale, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

export function fechaCorta(iso) {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
}

export function mesCorto(iso) {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleDateString(locale, { month: "short" }).replace(".", "");
}

export function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

export function inicioDeMesISO() {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
}

export function promedio(valores) {
  const lista = valores.filter((v) => Number.isFinite(Number(v)));
  if (!lista.length) return 0;
  return lista.reduce((acc, v) => acc + Number(v), 0) / lista.length;
}
