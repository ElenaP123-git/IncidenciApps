const pool = require('../db');

exports.listar = async () => {
  const { rows } = await pool.query(
    'SELECT * FROM incidencia ORDER BY fecha_creacion DESC'
  );
  return rows;
};

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query(
    'SELECT * FROM incidencia WHERE id = $1',
    [id]
  );
  return rows[0];
};

exports.insertar = async (i) => {
  const { rows } = await pool.query(
    `INSERT INTO incidencia
       (cif_empresa, creador, tecnico, tipo, descripcion, prioridad)
     VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'media'))
     RETURNING *`,
    [i.cif_empresa, i.creador, i.tecnico ?? null, i.tipo, i.descripcion, i.prioridad ?? null]
  );
  return rows[0];
};

exports.actualizar = async (id, i) => {
  const { rows } = await pool.query(
    `UPDATE incidencia
        SET tipo = $1, descripcion = $2, estado = $3, prioridad = $4, tecnico = $5
      WHERE id = $6
      RETURNING *`,
    [i.tipo, i.descripcion, i.estado, i.prioridad, i.tecnico ?? null, id]
  );
  return rows[0];
};

exports.eliminar = async (id) => {
  const resultado = await pool.query(
    'DELETE FROM incidencia WHERE id = $1',
    [id]
  );
  return resultado.rowCount > 0;
};