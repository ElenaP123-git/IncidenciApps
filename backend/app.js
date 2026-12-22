require('dotenv').config(); // siempre lo primero
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const { ErrorApi } = require('./utils/errores');

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el .env');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://127.0.0.1:5500' }));
app.use(express.json());

// Ruta de prueba
app.get('/api/estado', (req, res) => {
  res.json({ ok: true });
});

// Aquí irán las rutas de cada entidad:
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/incidencias', require('./routes/incidencias.routes'));
app.use('/api/tipos-incidencia', require('./routes/tipos.routes'));
app.use('/api/comentarios', require('./routes/comentarios.routes'));
app.get('/api/usuarios/:id/incidencias',
  require('./middlewares/auth').verificarToken,
  require('./controllers/incidencias.controller').deUsuario);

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
  if (err.code === '23505') { // UNIQUE de PostgreSQL (dos altas a la vez)
    return res.status(409).json({ error: 'Ese registro ya existe' });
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