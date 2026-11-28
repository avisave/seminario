const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function request(path, options = {}) {
  const esFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body && !esFormData ? { "Content-Type": "application/json" } : {}),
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

export const audioUrl = (audioId) => `${API_URL}/api/audios/${audioId}`;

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
  // Integración de IA: capa aditiva /v1; el modo simulado sigue intacto.
  estadoIA: () => request("/v1/estado"),
  modelosIA: () => request("/v1/models"),
  analizarIA: (datos) => request("/v1/analisis", json("POST", datos)),
  subirAudio: (blob, nombre, datos = {}) => {
    const formulario = new FormData();
    formulario.append("audio", blob, nombre);
    Object.entries(datos).forEach(([clave, valor]) => {
      if (valor !== undefined && valor !== null) formulario.append(clave, String(valor));
    });
    return request("/api/audios", { method: "POST", body: formulario });
  },
  limpiarDatos: () => request("/api/datos", { method: "DELETE" }),
  restablecerDemo: (datos) =>
    request("/api/datos/restablecer-demo", json("POST", datos)),
};
