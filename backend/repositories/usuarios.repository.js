const pool = require('../db');

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query('SELECT id, cif, nombre, email, rol FROM usuario WHERE id = $1', [id]);
  return rows[0];
};

// Solo para el inicio de sesión: es la única consulta que devuelve password_hash
exports.buscarPorEmail = async (email) => {
  const { rows } = await pool.query('SELECT * FROM usuario WHERE lower(email) = $1', [email]);
  return rows[0];
};

exports.existeEmpresa = async (cif) => {
  const { rowCount } = await pool.query('SELECT 1 FROM empresa WHERE cif = $1', [cif]);
  return rowCount > 0;
};

exports.insertar = async (u) => {
  const { rows } = await pool.query(
    `INSERT INTO usuario (cif, nombre, email, password_hash, rol) VALUES ($1, $2, $3, $4, $5)
     RETURNING id, cif, nombre, email, rol`,
    [u.cif, u.nombre, u.email, u.passwordHash, u.rol]
  );
  return rows[0];
};
