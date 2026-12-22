const pool = require('../db');

// JOIN entre comentario y usuario para devolver el nombre del autor
exports.listarPorIncidencia = async (incidencia) =>
  (await pool.query(
    `SELECT c.*, u.nombre AS autor_nombre, u.rol AS autor_rol
       FROM comentario c JOIN usuario u ON u.id = c.autor
      WHERE c.incidencia = $1 ORDER BY c.fecha_creacion, c.id`,
    [incidencia]
  )).rows;

const una = async (sql, valores) => (await pool.query(sql, valores)).rows[0];

exports.buscarPorId = (id) => una('SELECT * FROM comentario WHERE id = $1', [id]);

exports.insertar = (incidencia, autor, texto) =>
  una('INSERT INTO comentario (incidencia, autor, texto) VALUES ($1, $2, $3) RETURNING *', [incidencia, autor, texto]);

exports.actualizar = (id, texto) => una('UPDATE comentario SET texto = $1 WHERE id = $2 RETURNING *', [texto, id]);

exports.eliminar = (id) => pool.query('DELETE FROM comentario WHERE id = $1', [id]);
