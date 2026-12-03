const pool = require('../db');

exports.listarPorEmpresa = async (cifEmpresa) => {
  const { rows } = await pool.query(
    'SELECT * FROM incidencia WHERE cif_empresa = $1 ORDER BY fecha_creacion DESC',
    [cifEmpresa]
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
    `INSERT INTO incidencia (cif_empresa, creador, tipo, titulo, descripcion, prioridad)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [i.cif_empresa, i.creador, i.tipo, i.titulo, i.descripcion, i.prioridad]
  );
  return rows[0];
};

exports.actualizar = async (id, i) => {
  const { rows } = await pool.query(
    `UPDATE incidencia
        SET tipo = $1, titulo = $2, descripcion = $3,
            estado = $4, prioridad = $5, tecnico = $6
      WHERE id = $7
      RETURNING *`,
    [i.tipo, i.titulo, i.descripcion, i.estado, i.prioridad, i.tecnico, id]
  );
  return rows[0];
};

exports.eliminar = async (id) => {
  const resultado = await pool.query('DELETE FROM incidencia WHERE id = $1', [id]);
  return resultado.rowCount > 0;
};