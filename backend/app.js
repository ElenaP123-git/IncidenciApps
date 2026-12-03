require('dotenv').config(); // siempre lo primero
const express = require('express');
const pool = require('./db');
const { ErrorApi } = require('./utils/errores');

const app = express();
app.use(express.json());

// Ruta de prueba
app.get('/api/estado', (req, res) => {
  res.json({ ok: true });
});

// Aquí irán las rutas de cada entidad:
// app.use('/api/incidencias', require('./routes/incidencias.routes'));

// 404 para rutas que no existen
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador de errores único (siempre al final)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  if (err instanceof ErrorApi) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err); // el detalle solo en el servidor
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a PostgreSQL correcta');
  } catch (err) {
    console.error('No se pudo conectar a PostgreSQL:', err.message);
  }
});