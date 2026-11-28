/* =========================================================
   DATOS FICTICIOS DE DEMOSTRACIÓN
   ---------------------------------------------------------
   Todos los participantes, evaluaciones y resultados de este
   archivo son ficticios y se usan únicamente para mostrar la
   interfaz mientras no exista conexión con el backend de IA.
   No corresponden a personas reales ni a diagnósticos.
   ========================================================= */

export const TIPOS_EVALUACION = {
  habla: { label: "Habla", color: "cyan" },
  lectura: { label: "Lectura", color: "yellow" },
  combinado: { label: "Integral", color: "primary" },
};

export const ESTADOS_EVALUACION = {
  completada: { label: "Completada", tone: "success" },
  procesando: { label: "Procesando", tone: "yellow" },
  revision: { label: "Por revisar", tone: "cyan" },
};

export const NIVELES_RESULTADO = {
  adecuado: { label: "Sin alertas", tone: "success" },
  leve: { label: "Alerta leve", tone: "yellow" },
  revisar: { label: "A revisar", tone: "danger" },
  proceso: { label: "En proceso", tone: "neutral" },
};

export const PARTICIPANTES_DEMO = [
  {
    id: "p-001",
    codigo: "PAR-001",
    nombre: "Emilia Rojas",
    edad: 6,
    curso: "1° básico",
    fechaRegistro: "2026-03-04",
    observaciones: "Participante de demostración. Sin antecedentes registrados.",
  },
  {
    id: "p-002",
    codigo: "PAR-002",
    nombre: "Mateo Fuentes",
    edad: 7,
    curso: "2° básico",
    fechaRegistro: "2026-03-11",
    observaciones: "Participante de demostración. Registro creado para pruebas de interfaz.",
  },
  {
    id: "p-003",
    codigo: "PAR-003",
    nombre: "Sofía Contreras",
    edad: 6,
    curso: "1° básico",
    fechaRegistro: "2026-03-18",
    observaciones: "Participante de demostración.",
  },
  {
    id: "p-004",
    codigo: "PAR-004",
    nombre: "Tomás Herrera",
    edad: 8,
    curso: "3° básico",
    fechaRegistro: "2026-04-02",
    observaciones: "Participante de demostración.",
  },
  {
    id: "p-005",
    codigo: "PAR-005",
    nombre: "Isidora Vargas",
    edad: 7,
    curso: "2° básico",
    fechaRegistro: "2026-04-15",
    observaciones: "Participante de demostración.",
  },
  {
    id: "p-006",
    codigo: "PAR-006",
    nombre: "Benjamín Soto",
    edad: 9,
    curso: "4° básico",
    fechaRegistro: "2026-05-06",
    observaciones: "Participante de demostración.",
  },
  {
    id: "p-007",
    codigo: "PAR-007",
    nombre: "Antonia Silva",
    edad: 6,
    curso: "1° básico",
    fechaRegistro: "2026-05-20",
    observaciones: "Participante de demostración.",
  },
  {
    id: "p-008",
    codigo: "PAR-008",
    nombre: "Lucas Medina",
    edad: 8,
    curso: "3° básico",
    fechaRegistro: "2026-06-03",
    observaciones: "Participante de demostración.",
  },
];

export const EVALUACIONES_DEMO = [
  {
    id: "e-001",
    codigo: "EVL-2026-001",
    participanteId: "p-001",
    tipo: "habla",
    fecha: "2026-04-14T10:20:00",
    duracionSeg: 42,
    estado: "completada",
    esDemostracion: true,
    tarea: "Palabras con /r/ y /rr/",
    resultado: {
      nivel: "leve",
      precision: 88,
      fonemasEvaluados: 24,
      omisiones: 1,
      sustituciones: 2,
      distorsiones: 1,
      fonemas: [
        { fonema: "/r/", estado: "Sustitución", ejemplo: '"ratón" → "atón"' },
        { fonema: "/rr/", estado: "Distorsión", ejemplo: '"perro" → "pero"' },
        { fonema: "/s/", estado: "Correcto", ejemplo: "Producción esperada" },
      ],
      observaciones:
        "Resultado simulado de demostración. Se sugiere revisión profesional de los fonemas señalados.",
    },
  },
  {
    id: "e-002",
    codigo: "EVL-2026-002",
    participanteId: "p-002",
    tipo: "lectura",
    fecha: "2026-04-22T11:05:00",
    duracionSeg: 68,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: El árbol del patio",
    resultado: {
      nivel: "adecuado",
      palabrasPorMinuto: 82,
      precision: 96,
      omisiones: 1,
      sustituciones: 1,
      repeticiones: 0,
      tiempoSeg: 68,
      totalPalabras: 93,
      observaciones:
        "Resultado simulado de demostración. Fluidez y precisión dentro del rango esperado para la muestra ficticia.",
    },
  },
  {
    id: "e-003",
    codigo: "EVL-2026-003",
    participanteId: "p-003",
    tipo: "habla",
    fecha: "2026-05-06T09:40:00",
    duracionSeg: 38,
    estado: "completada",
    esDemostracion: true,
    tarea: "Sílabas trabadas",
    resultado: {
      nivel: "revisar",
      precision: 74,
      fonemasEvaluados: 20,
      omisiones: 2,
      sustituciones: 3,
      distorsiones: 2,
      fonemas: [
        { fonema: "/bl/", estado: "Omisión", ejemplo: '"blusa" → "busa"' },
        { fonema: "/tr/", estado: "Sustitución", ejemplo: '"tren" → "ten"' },
        { fonema: "/pl/", estado: "Distorsión", ejemplo: '"plato" → "pato"' },
      ],
      observaciones:
        "Resultado simulado de demostración. Se recomienda una revisión más detallada por un profesional del área.",
    },
  },
  {
    id: "e-004",
    codigo: "EVL-2026-004",
    participanteId: "p-004",
    tipo: "lectura",
    fecha: "2026-05-13T10:15:00",
    duracionSeg: 94,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: La plaza del barrio",
    resultado: {
      nivel: "leve",
      palabrasPorMinuto: 61,
      precision: 89,
      omisiones: 3,
      sustituciones: 2,
      repeticiones: 3,
      tiempoSeg: 94,
      totalPalabras: 96,
      observaciones:
        "Resultado simulado de demostración. La velocidad lectora aparece bajo el rango de referencia de la muestra.",
    },
  },
  {
    id: "e-005",
    codigo: "EVL-2026-005",
    participanteId: "p-005",
    tipo: "habla",
    fecha: "2026-05-21T08:55:00",
    duracionSeg: 45,
    estado: "revision",
    esDemostracion: true,
    tarea: "Palabras con /s/ y /l/",
    resultado: {
      nivel: "leve",
      precision: 91,
      fonemasEvaluados: 22,
      omisiones: 1,
      sustituciones: 1,
      distorsiones: 1,
      fonemas: [
        { fonema: "/s/", estado: "Correcto", ejemplo: "Producción esperada" },
        { fonema: "/l/", estado: "Distorsión", ejemplo: '"lápiz" → "ápiz"' },
      ],
      observaciones:
        "Resultado simulado de demostración. Muestra marcada para revisión profesional.",
    },
  },
  {
    id: "e-006",
    codigo: "EVL-2026-006",
    participanteId: "p-006",
    tipo: "lectura",
    fecha: "2026-05-28T11:30:00",
    duracionSeg: 76,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: El viaje de la tortuga",
    resultado: {
      nivel: "adecuado",
      palabrasPorMinuto: 104,
      precision: 97,
      omisiones: 0,
      sustituciones: 1,
      repeticiones: 1,
      tiempoSeg: 76,
      totalPalabras: 132,
      observaciones:
        "Resultado simulado de demostración. Lectura fluida en la muestra ficticia.",
    },
  },
  {
    id: "e-007",
    codigo: "EVL-2026-007",
    participanteId: "p-007",
    tipo: "habla",
    fecha: "2026-06-03T09:10:00",
    duracionSeg: 36,
    estado: "completada",
    esDemostracion: true,
    tarea: "Palabras con /k/ y /g/",
    resultado: {
      nivel: "adecuado",
      precision: 95,
      fonemasEvaluados: 18,
      omisiones: 0,
      sustituciones: 1,
      distorsiones: 0,
      fonemas: [
        { fonema: "/k/", estado: "Correcto", ejemplo: "Producción esperada" },
        { fonema: "/g/", estado: "Correcto", ejemplo: "Producción esperada" },
      ],
      observaciones:
        "Resultado simulado de demostración. Sin alertas relevantes en la muestra ficticia.",
    },
  },
  {
    id: "e-008",
    codigo: "EVL-2026-008",
    participanteId: "p-008",
    tipo: "lectura",
    fecha: "2026-06-10T10:45:00",
    duracionSeg: 88,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: La feria del pueblo",
    resultado: {
      nivel: "revisar",
      palabrasPorMinuto: 54,
      precision: 84,
      omisiones: 5,
      sustituciones: 4,
      repeticiones: 4,
      tiempoSeg: 88,
      totalPalabras: 79,
      observaciones:
        "Resultado simulado de demostración. Se observan omisiones y repeticiones frecuentes en la muestra.",
    },
  },
  {
    id: "e-009",
    codigo: "EVL-2026-009",
    participanteId: "p-002",
    tipo: "habla",
    fecha: "2026-06-17T09:25:00",
    duracionSeg: 40,
    estado: "completada",
    esDemostracion: true,
    tarea: "Palabras con /r/ y /rr/",
    resultado: {
      nivel: "adecuado",
      precision: 93,
      fonemasEvaluados: 24,
      omisiones: 0,
      sustituciones: 1,
      distorsiones: 1,
      fonemas: [
        { fonema: "/r/", estado: "Correcto", ejemplo: "Producción esperada" },
        { fonema: "/rr/", estado: "Distorsión", ejemplo: '"carro" → "caro"' },
      ],
      observaciones:
        "Resultado simulado de demostración. Única observación menor en /rr/.",
    },
  },
  {
    id: "e-010",
    codigo: "EVL-2026-010",
    participanteId: "p-004",
    tipo: "lectura",
    fecha: "2026-06-20T12:00:00",
    duracionSeg: 71,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: El árbol del patio",
    resultado: {
      nivel: "leve",
      palabrasPorMinuto: 72,
      precision: 92,
      omisiones: 2,
      sustituciones: 2,
      repeticiones: 2,
      tiempoSeg: 71,
      totalPalabras: 85,
      observaciones:
        "Resultado simulado de demostración. Mejora respecto de la evaluación anterior de la muestra.",
    },
  },
  {
    id: "e-011",
    codigo: "EVL-2026-011",
    participanteId: "p-005",
    tipo: "lectura",
    fecha: "2026-06-23T10:05:00",
    duracionSeg: 82,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: La plaza del barrio",
    resultado: {
      nivel: "adecuado",
      palabrasPorMinuto: 89,
      precision: 94,
      omisiones: 1,
      sustituciones: 2,
      repeticiones: 1,
      tiempoSeg: 82,
      totalPalabras: 121,
      observaciones:
        "Resultado simulado de demostración. Desempeño adecuado en la muestra ficticia.",
    },
  },
  {
    id: "e-012",
    codigo: "EVL-2026-012",
    participanteId: "p-001",
    tipo: "lectura",
    fecha: "2026-06-26T09:50:00",
    duracionSeg: 96,
    estado: "completada",
    esDemostracion: true,
    tarea: "Texto: El viaje de la tortuga",
    resultado: {
      nivel: "leve",
      palabrasPorMinuto: 58,
      precision: 88,
      omisiones: 4,
      sustituciones: 3,
      repeticiones: 3,
      tiempoSeg: 96,
      totalPalabras: 92,
      observaciones:
        "Resultado simulado de demostración. Se recomienda continuar el seguimiento de la fluidez lectora.",
    },
  },
];

export const TEXTOS_LECTURA = [
  {
    id: "texto-1",
    titulo: "El árbol del patio",
    nivel: "Inicial",
    palabras: 52,
    contenido:
      "En el patio de la casa hay un árbol muy grande. Por la mañana, los pájaros cantan entre sus ramas y el sol entra por las hojas. Los niños juegan a su sombra y escuchan el viento. Cuando llega la tarde, el árbol parece dormir y todo el patio queda en silencio.",
  },
  {
    id: "texto-2",
    titulo: "La plaza del barrio",
    nivel: "Intermedio",
    palabras: 49,
    contenido:
      "La plaza del barrio está cerca de la escuela. Tiene bancas de madera, una fuente pequeña y muchos árboles. Cada sábado, las familias llegan con mantas y comida para compartir. Los niños corren, saltan y juegan con la pelota hasta que el sol se esconde detrás de las casas.",
  },
  {
    id: "texto-3",
    titulo: "El viaje de la tortuga",
    nivel: "Avanzado",
    palabras: 63,
    contenido:
      "Una tortuga llamada Lila vivía en una laguna tranquila. Un día decidió caminar hasta la colina para ver el mar. Avanzó despacio, con paciencia, mirando las flores y escuchando a los insectos. Cuando por fin llegó a la cima, descubrió un horizonte azul que brillaba bajo el sol. Lila sonrió y comprendió que cada paso, aunque pequeño, la había acercado a su sueño.",
  },
];

export const TAREAS_HABLA = [
  {
    id: "tarea-1",
    nombre: "Palabras con /r/ y /rr/",
    indicacion: "Pide al participante repetir cada palabra después de escucharla.",
    palabras: ["ratón", "perro", "carro", "rueda", "tierra", "reloj"],
  },
  {
    id: "tarea-2",
    nombre: "Sílabas trabadas",
    indicacion: "Pide al participante repetir las palabras de forma pausada.",
    palabras: ["blusa", "tren", "plato", "globo", "brazo", "flor"],
  },
  {
    id: "tarea-3",
    nombre: "Palabras con /s/ y /l/",
    indicacion: "Pide al participante nombrar cada palabra señalada.",
    palabras: ["sol", "lápiz", "silla", "luna", "sopa", "limón"],
  },
];

export const CONFIGURACION_INICIAL = {
  institucion: "Centro de Apoyo Escolar Demo",
  profesional: "Profesional de demostración",
  correo: "demo@institucion.cl",
  idioma: "es-CL",
  umbralAlerta: "leve",
  notificaciones: true,
  mostrarConfianza: true,
  modoDemostracion: true,
};
