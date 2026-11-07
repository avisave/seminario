const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;

  const responseText = await response.text();
  let body = null;
  if (responseText) {
    try {
      body = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("El backend devolvió una respuesta no válida.");
      }
    }
  }
  if (!response.ok) {
    const detail = body?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : detail;
    throw new Error(message || `Error del servidor (${response.status}).`);
  }
  return body;
}

function json(method, value) {
  return { method, body: JSON.stringify(value) };
}

export const api = {
  estado: () => request("/estado"),
  listarParticipantes: () => request("/api/participantes"),
  crearParticipante: (datos) => request("/api/participantes", json("POST", datos)),
  actualizarParticipante: (id, datos) =>
    request(`/api/participantes/${encodeURIComponent(id)}`, json("PUT", datos)),
  eliminarParticipante: (id) =>
    request(`/api/participantes/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listarEvaluaciones: () => request("/api/evaluaciones"),
  crearEvaluacion: (datos) => request("/api/evaluaciones", json("POST", datos)),
  leerConfiguracion: () => request("/api/configuracion"),
  guardarConfiguracion: (datos) => request("/api/configuracion", json("PUT", datos)),
  analizar: (tipo, datos) => request(`/api/analisis/${tipo}`, json("POST", datos)),
  limpiarDatos: () => request("/api/datos", { method: "DELETE" }),
  restablecerDemo: (datos) =>
    request("/api/datos/restablecer-demo", json("POST", datos)),
};
