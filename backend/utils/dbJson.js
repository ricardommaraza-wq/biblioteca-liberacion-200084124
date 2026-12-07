
const fs = require('fs');
const path = require('path');

const archivoDB = path.join(__dirname, '../data/data.json');

function leerDB() {
  const contenido = fs.readFileSync(archivoDB, 'utf8');
  return JSON.parse(contenido);
}

function guardarDB(datos) {
  fs.writeFileSync(
    archivoDB,
    JSON.stringify(datos, null, 2),
    'utf8'
  );
}

module.exports = { leerDB, guardarDB };
