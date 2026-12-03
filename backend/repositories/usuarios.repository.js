const pool = require('../db');

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query(
    'SELECT id, cif, nombre, email, rol FROM usuario WHERE id = $1',
    [id]
  );
  return rows[0];
};