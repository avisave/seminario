/*
  DDL de MongoDB para el almacenamiento de audios.
  Fuente: backend/app/mongo.py y backend/app/main.py.

  Base de datos por defecto: seminario_audio
  Bucket GridFS: audios
  Colecciones: audios.files y audios.chunks

  Ejecución sugerida:
    mongosh "mongodb://localhost:27017/seminario_audio" --file mongodb.js

  Estructura real del campo metadata en audios.files:
    {
      nombre: string,
      content_type: string,
      fecha_carga: string,
      participante_id: string | null,
      tipo: string | null,
      origen_audio: "grabacion" | "archivo",
      tamano_bytes: number
    }
*/

const dbName = "seminario_audio";
const bucketName = "audios";
const database = db.getSiblingDB(dbName);
const colecciones = new Set(database.getCollectionNames());

for (const nombre of [`${bucketName}.files`, `${bucketName}.chunks`]) {
  if (!colecciones.has(nombre)) {
    database.createCollection(nombre);
  }
}

// Los nombres de índice se dejan implícitos para coincidir con
// inicializar_bd_audios() de mongo.py.
database[`${bucketName}.files`].createIndex({ filename: 1, uploadDate: 1 });

database[`${bucketName}.chunks`].createIndex(
  { files_id: 1, n: 1 },
  { unique: true }
);

database[`${bucketName}.files`].createIndex({ "metadata.participante_id": 1 });

database[`${bucketName}.files`].createIndex({ "metadata.tipo": 1 });

printjson({
  base_datos: dbName,
  bucket: bucketName,
  colecciones: database.getCollectionNames().filter((n) => n.startsWith(`${bucketName}.`)),
  indices_files: database[`${bucketName}.files`].getIndexes().map((i) => i.name),
  indices_chunks: database[`${bucketName}.chunks`].getIndexes().map((i) => i.name),
});
