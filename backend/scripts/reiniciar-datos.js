// Borra todos los datos y vuelve a cargar los de prueba (database/datos_prueba.sql).
// Se ejecuta con: npm run seed (o npm run reset-db)
// Hay que hacerlo antes de lanzar la colección de Thunder Client, para que los ids sean siempre los mismos.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../db');

async function reiniciar() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../../database/datos_prueba.sql'), 'utf8');
    const esquema = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
    await pool.query(esquema); // crea las tablas si no existen
    await pool.query('TRUNCATE comentario, incidencia, tipo_incidencia, usuario, empresa RESTART IDENTITY CASCADE');
    await pool.query(sql);
    console.log('Datos de prueba restaurados');
  } catch (error) {
    console.log('Error al restaurar los datos: ' + error.message);
    process.exitCode = 1;
  }
  await pool.end();
}

reiniciar();
