/* Exportación de informes: CSV descargable e impresión a PDF. */

function escaparCSV(valor) {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  if (/[";\n]/.test(texto)) {
    return `"${texto.replaceAll('"', '""')}"`;
  }
  return texto;
}

export function descargarCSV(nombreArchivo, filas) {
  if (!filas.length) return;
  const encabezados = Object.keys(filas[0]);
  const lineas = [
    encabezados.map(escaparCSV).join(";"),
    ...filas.map((fila) => encabezados.map((clave) => escaparCSV(fila[clave])).join(";")),
  ];

  // BOM para que Excel reconozca UTF-8 con tildes.
  const contenido = `\uFEFF${lineas.join("\r\n")}`;
  const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo.endsWith(".csv") ? nombreArchivo : `${nombreArchivo}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

export function imprimirInforme() {
  window.print();
}
