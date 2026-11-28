import { useMemo, useState } from "react";
import {
  CalendarRange,
  ClipboardList,
  Download,
  FileBarChart,
  Info,
  Printer,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { NivelBadge, TipoBadge } from "../components/Badge.jsx";
import { BarChart, DonutChart, TrendChart } from "../components/Charts.jsx";
import { useApp } from "../context/AppContext.jsx";
import { NIVELES_RESULTADO } from "../data/mockData.js";
import {
  formatFechaHora,
  formatNumero,
  mesCorto,
  promedio,
} from "../utils/format.js";
import { descargarCSV, imprimirInforme } from "../utils/export.js";
import "../styles/informes.css";

const COLORES_NIVEL = {
  adecuado: "#2f9e7e",
  leve: "#f2c94c",
  revisar: "#c45d5d",
  proceso: "#9db1b6",
};

function nivelDe(evaluacion) {
  if (evaluacion.tipo === "combinado") {
    return evaluacion.resultado?.habla?.nivel ?? "proceso";
  }
  return evaluacion.resultado?.nivel;
}

function precisionDe(evaluacion) {
  if (evaluacion.tipo === "combinado") {
    return evaluacion.resultado?.habla?.precision;
  }
  return evaluacion.resultado?.precision;
}

export default function Informes() {
  const { evaluaciones, participantes, configuracion, mostrarToast } = useApp();
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [tipo, setTipo] = useState("todos");

  const filtradas = useMemo(() => {
    const inicio = desde ? new Date(`${desde}T00:00:00`) : null;
    const fin = hasta ? new Date(`${hasta}T23:59:59`) : null;
    return evaluaciones.filter((evaluacion) => {
      const fecha = new Date(evaluacion.fecha);
      const coincideFecha = (!inicio || fecha >= inicio) && (!fin || fecha <= fin);
      const coincideTipo =
        tipo === "todos" ||
        evaluacion.tipo === tipo ||
        (evaluacion.tipo === "combinado" && ["habla", "lectura"].includes(tipo));
      return coincideFecha && coincideTipo;
    });
  }, [evaluaciones, desde, hasta, tipo]);

  const totalHabla = filtradas.filter(
    (evaluacion) => evaluacion.tipo === "habla" || evaluacion.tipo === "combinado"
  ).length;
  const totalLectura = filtradas.filter(
    (evaluacion) => evaluacion.tipo === "lectura" || evaluacion.tipo === "combinado"
  ).length;
  const participantesEvaluados = new Set(filtradas.map((evaluacion) => evaluacion.participanteId)).size;
  const precisionPromedio = promedio(filtradas.map(precisionDe));
  const alertas = filtradas.filter((evaluacion) => nivelDe(evaluacion) === "revisar").length;

  const porNivel = useMemo(() => {
    const conteo = { adecuado: 0, leve: 0, revisar: 0 };
    filtradas.forEach((evaluacion) => {
      const nivel = nivelDe(evaluacion);
      if (nivel && conteo[nivel] !== undefined) conteo[nivel] += 1;
    });
    return Object.entries(conteo).map(([nivel, valor]) => ({
      label: NIVELES_RESULTADO[nivel].label,
      value: valor,
      color: COLORES_NIVEL[nivel],
    }));
  }, [filtradas]);

  const tendencia = useMemo(() => {
    if (!filtradas.length) return [];
    const fechas = filtradas.map((evaluacion) => new Date(evaluacion.fecha));
    const ultima = new Date(Math.max(...fechas));
    const meses = [];
    for (let atras = 5; atras >= 0; atras -= 1) {
      const fecha = new Date(ultima.getFullYear(), ultima.getMonth() - atras, 1);
      meses.push({
        clave: `${fecha.getFullYear()}-${fecha.getMonth()}`,
        label: mesCorto(fecha.toISOString()),
        value: 0,
      });
    }
    filtradas.forEach((evaluacion) => {
      const fecha = new Date(evaluacion.fecha);
      const clave = `${fecha.getFullYear()}-${fecha.getMonth()}`;
      const mes = meses.find((item) => item.clave === clave);
      if (mes) mes.value += 1;
    });
    return meses;
  }, [filtradas]);

  const porParticipante = useMemo(() => {
    return participantes
      .map((participante) => {
        const suyas = filtradas.filter(
          (evaluacion) => evaluacion.participanteId === participante.id
        );
        if (!suyas.length) return null;
        const conteoNiveles = { adecuado: 0, leve: 0, revisar: 0 };
        suyas.forEach((evaluacion) => {
          const nivel = nivelDe(evaluacion);
          if (nivel && conteoNiveles[nivel] !== undefined) conteoNiveles[nivel] += 1;
        });
        const nivelPredominante = Object.entries(conteoNiveles).sort((a, b) => b[1] - a[1])[0][0];
        const ultima = [...suyas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];
        return {
          participante,
          total: suyas.length,
          habla: suyas.filter(
            (evaluacion) => evaluacion.tipo === "habla" || evaluacion.tipo === "combinado"
          ).length,
          lectura: suyas.filter(
            (evaluacion) => evaluacion.tipo === "lectura" || evaluacion.tipo === "combinado"
          ).length,
          precision: Math.round(promedio(suyas.map(precisionDe))),
          nivelPredominante,
          ultima,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.total - a.total);
  }, [participantes, filtradas]);

  const barrasParticipante = porParticipante.slice(0, 6).map((fila, indice) => ({
    label: fila.participante.nombre,
    value: fila.total,
    color: indice % 2 === 0 ? "#20c5d5" : "#f2c94c",
  }));

  function exportarResumen() {
    if (!porParticipante.length) {
      mostrarToast("No hay datos para exportar con los filtros actuales.", "danger");
      return;
    }
    const filas = porParticipante.map((fila) => ({
      Codigo: fila.participante.codigo,
      Participante: fila.participante.nombre,
      Edad: fila.participante.edad,
      Curso: fila.participante.curso || "No especificado",
      Evaluaciones: fila.total,
      Habla: fila.habla,
      Lectura: fila.lectura,
      PrecisionPromedio: `${fila.precision}%`,
      NivelPredominante: NIVELES_RESULTADO[fila.nivelPredominante]?.label ?? "—",
      UltimaEvaluacion: formatFechaHora(fila.ultima.fecha),
      Origen: "Demostracion",
    }));
    descargarCSV("informe-resumen-demo.csv", filas);
    mostrarToast("Informe resumido exportado en CSV.", "success");
  }

  function exportarDetalle() {
    if (!filtradas.length) {
      mostrarToast("No hay evaluaciones para exportar con los filtros actuales.", "danger");
      return;
    }
    const filas = filtradas.map((evaluacion) => {
      const participante = participantes.find((p) => p.id === evaluacion.participanteId);
      return {
        Codigo: evaluacion.codigo,
        Participante: participante?.nombre ?? "Participante eliminado",
        Tipo: evaluacion.tipo,
        Tarea: evaluacion.tarea,
        Fecha: formatFechaHora(evaluacion.fecha),
        Precision: `${evaluacion.resultado?.precision ?? "—"}%`,
        Nivel: NIVELES_RESULTADO[evaluacion.resultado?.nivel]?.label ?? "—",
        Origen: "Demostracion",
      };
    });
    descargarCSV("informe-detalle-demo.csv", filas);
    mostrarToast("Detalle de evaluaciones exportado en CSV.", "success");
  }

  return (
    <div className="page informes-page">
      <PageHeader
        tag="Análisis"
        title="Informes"
        subtitle="Resumen de las evaluaciones registradas, con gráficos y opciones de exportación."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={exportarDetalle}>
              <Download size={16} />
              Exportar detalle
            </button>
            <button type="button" className="btn-primary" onClick={imprimirInforme}>
              <Printer size={16} />
              Imprimir / PDF
            </button>
          </>
        }
      />

      <div className="print-header">
        <h1>Informe de evaluaciones</h1>
        <p>
          {configuracion.institucion} · Generado el{" "}
          {formatFechaHora(new Date().toISOString())}
        </p>
        <span>Los indicadores de análisis son simulados y no constituyen un diagnóstico.</span>
      </div>

      <div className="notice notice--info no-print">
        <Info size={16} />
        <div>
          <strong>Resultados simulados</strong>
          Los registros se cargan desde el backend. Las métricas de evaluación son simuladas y no
          constituyen un diagnóstico; cifras y gráficos cambian según los filtros.
        </div>
      </div>

      <section className="card informes-filters no-print">
        <div className="informes-filters-title">
          <CalendarRange size={16} />
          <h2>Rango de análisis</h2>
        </div>
        <div className="informes-filters-grid">
          <div className="form-field">
            <label htmlFor="informe-desde">Desde</label>
            <input
              id="informe-desde"
              type="date"
              value={desde}
              onChange={(event) => setDesde(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="informe-hasta">Hasta</label>
            <input
              id="informe-hasta"
              type="date"
              value={hasta}
              onChange={(event) => setHasta(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="informe-tipo">Tipo</label>
            <select id="informe-tipo" value={tipo} onChange={(event) => setTipo(event.target.value)}>
              <option value="todos">Todos los tipos</option>
              <option value="habla">Habla</option>
              <option value="lectura">Lectura</option>
              <option value="combinado">Integral</option>
            </select>
          </div>
          <div className="form-field informes-filter-action">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setDesde("");
                setHasta("");
                setTipo("todos");
              }}
            >
              Restablecer
            </button>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          icon={ClipboardList}
          label="Evaluaciones en el rango"
          value={filtradas.length}
          hint={`${totalHabla} habla · ${totalLectura} lectura`}
          tone="cyan"
        />
        <StatCard
          icon={Users}
          label="Participantes evaluados"
          value={participantesEvaluados}
          hint={`${participantes.length} registrados`}
          tone="primary"
        />
        <StatCard
          icon={Target}
          label="Precisión promedio"
          value={`${formatNumero(precisionPromedio)}%`}
          hint="Muestra simulada"
          tone="success"
        />
        <StatCard
          icon={ShieldAlert}
          label="Evaluaciones por revisar"
          value={alertas}
          hint="Nivel de alerta"
          tone="yellow"
        />
      </section>

      <div className="informes-charts">
        <section className="card informes-chart-card informes-chart-card--wide">
          <div className="card-head">
            <div>
              <h2>Evolución de las evaluaciones</h2>
              <p>Cantidad de evaluaciones por mes en el rango analizado.</p>
            </div>
            <span className="chart-tag">Últimos 6 meses</span>
          </div>
          <div className="card-body">
            {tendencia.length ? (
              <TrendChart points={tendencia} color="#087e8b" suffix=" eval." />
            ) : (
              <div className="empty-state">
                <FileBarChart size={32} />
                <strong>Sin datos en el rango</strong>
                <span>Ajusta las fechas para visualizar la evolución.</span>
              </div>
            )}
          </div>
        </section>

        <section className="card informes-chart-card">
          <div className="card-head">
            <div>
              <h2>Distribución por nivel</h2>
              <p>Resultados según el nivel de alerta.</p>
            </div>
          </div>
          <div className="card-body">
            <DonutChart data={porNivel} centerLabel="Evaluaciones" />
          </div>
        </section>

        <section className="card informes-chart-card">
          <div className="card-head">
            <div>
              <h2>Evaluaciones por participante</h2>
              <p>Participantes con mayor cantidad de registros.</p>
            </div>
          </div>
          <div className="card-body">
            {barrasParticipante.length ? (
              <BarChart data={barrasParticipante} />
            ) : (
              <div className="empty-state">
                <Users size={32} />
                <strong>Sin participantes en el rango</strong>
                <span>Registra evaluaciones para ver la distribución.</span>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="card informes-table-card">
        <div className="card-head">
          <div>
            <h2>Resumen por participante</h2>
            <p>Promedios y última evaluación dentro del rango seleccionado.</p>
          </div>
          <button type="button" className="btn-secondary btn-sm no-print" onClick={exportarResumen}>
            <Download size={15} />
            Exportar resumen
          </button>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Participante</th>
                <th>Evaluaciones</th>
                <th>Habla</th>
                <th>Lectura</th>
                <th>Precisión promedio</th>
                <th>Nivel predominante</th>
                <th>Última evaluación</th>
              </tr>
            </thead>
            <tbody>
              {porParticipante.map((fila) => (
                <tr key={fila.participante.id}>
                  <td>
                    <div className="cell-strong">
                      <span className="code-pill">{fila.participante.codigo}</span>
                      <strong>{fila.participante.nombre}</strong>
                    </div>
                  </td>
                  <td>{fila.total}</td>
                  <td>{fila.habla}</td>
                  <td>{fila.lectura}</td>
                  <td>{fila.precision}%</td>
                  <td>
                    <NivelBadge nivel={fila.nivelPredominante} />
                  </td>
                  <td>
                    <div className="informe-ultima">
                      <span>{formatFechaHora(fila.ultima.fecha)}</span>
                      <TipoBadge tipo={fila.ultima.tipo} />
                    </div>
                  </td>
                </tr>
              ))}

              {porParticipante.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <FileBarChart size={34} />
                      <strong>Sin información para el rango seleccionado</strong>
                      <span>Modifica las fechas o el tipo de evaluación.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="informes-disclaimer">
        Este informe es una herramienta de apoyo y no reemplaza la evaluación de un profesional. Los
        resultados mostrados son simulados y no constituyen un diagnóstico médico.
      </p>
    </div>
  );
}
