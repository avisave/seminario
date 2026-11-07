# Sistema inteligente de apoyo a la evaluación del habla y la lectura

Frontend en **React + Vite** para una herramienta de apoyo a la detección temprana de posibles
dificultades del habla y la lectura infantil.

> **Importante:** esta aplicación es una herramienta de apoyo. No entrega diagnósticos médicos.
> Los datos y resultados incluidos son ficticios y de demostración.

## Requisitos

- Node.js 20 o superior
- npm 10 o superior

## Ejecución

```bash
npm install
npm run dev
```

La aplicación se abre en `http://localhost:5173`.

Otros comandos:

```bash
npm run build     # compilación de producción
npm run preview   # previsualizar la compilación
```

## Conexión con el backend

La vista usa el backend FastAPI en `http://127.0.0.1:8000`. Vite reenvía `/api` y `/estado`
al backend durante el desarrollo. Para ejecutar la aplicación completa, desde la raíz del proyecto
crea y configura el entorno del backend:

```powershell
cd controler/proyecto-titulacion/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
Copy-Item .env.example .env
# Configura las credenciales de PostgreSQL en .env
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Después, en otra terminal, inicia Vite desde `vista/vista`. En otro entorno, define `VITE_API_URL`
con la URL base de la API antes de compilar.

Participantes, evaluaciones y preferencias se guardan en la base de datos configurada. El botón
“Restablecer datos de demostración” carga datos ficticios en esa base; “Limpiar datos” los elimina.
Los archivos de audio no se envían ni guardan en el servidor. Los análisis se generan en el backend,
pero siguen siendo simulaciones: no hay un modelo de IA conectado y no deben usarse como diagnóstico.

El backend actual no incluye autenticación ni control de acceso. Úsalo solo en un entorno local de
desarrollo y no almacenes datos reales de menores hasta implementar esas protecciones.

## Vistas

| Ruta             | Vista                                                        |
| ---------------- | ------------------------------------------------------------ |
| `/`              | Dashboard con indicadores, actividad reciente y accesos       |
| `/participantes` | Registro, edición, consulta, búsqueda y eliminación           |
| `/habla`         | Evaluación del habla con grabación/carga y resultados         |
| `/lectura`       | Evaluación de lectura con textos, grabación y resultados      |
| `/historial`     | Historial con filtros por participante, tipo y fecha          |
| `/informes`      | Resumen, gráficos, exportación CSV e impresión/PDF            |
| `/configuracion` | Preferencias generales e información del sistema              |

## Estructura

```
src/
  components/   Componentes reutilizables (menú, tarjetas, modales, audio, gráficos)
  context/      Estado compartido de participantes, evaluaciones y preferencias
  data/         Datos ficticios de demostración
  hooks/        Simulación del procesamiento de análisis
  pages/        Vistas de la aplicación
  styles/       Hojas de estilo por vista y estilos globales
  utils/        Formatos, exportación y generación de resultados simulados
```

## Estado de integración

- La gestión de participantes, evaluaciones e institución se conecta a FastAPI y PostgreSQL.
- Las pantallas de informes e historial usan los datos obtenidos desde el backend.
- El análisis de habla y lectura consulta la API, pero entrega resultados explícitamente simulados.
- El audio se conserva localmente en el navegador; no se carga en MongoDB ni se envía a la API.
- Los datos persisten en el servidor y no se eliminan al recargar la página.
