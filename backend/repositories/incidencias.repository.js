const pool = require('../db');

// JOIN con tipo_incidencia y usuario para devolver nombres además de ids
const CON_NOMBRES = `
  SELECT i.*, t.nombre AS tipo_nombre, c.nombre AS creador_nombre, tec.nombre AS tecnico_nombre
    FROM incidencia i
    JOIN tipo_incidencia t ON t.id = i.tipo
    JOIN usuario c ON c.id = i.creador
    LEFT JOIN usuario tec ON tec.id = i.tecnico`;

exports.listarPorEmpresa = async (cifEmpresa, creador = null) => {
  const { rows } = await pool.query(
    `${CON_NOMBRES} WHERE i.cif_empresa = $1 AND ($2::int IS NULL OR i.creador = $2)
     ORDER BY i.fecha_creacion DESC`,
    [cifEmpresa, creador]
  );
  return rows;
};

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query(`${CON_NOMBRES} WHERE i.id = $1`, [id]);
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

// Solo actualiza si el técnico sigue siendo el que se leyó: evita que dos se asignen a la vez
exports.actualizar = async (id, i, tecnicoLeido) => {
  const { rows } = await pool.query(
    `UPDATE incidencia
        SET tipo = $1, titulo = $2, descripcion = $3,
            estado = $4, prioridad = $5, tecnico = $6
      WHERE id = $7 AND tecnico IS NOT DISTINCT FROM $8::int
      RETURNING *`,
    [i.tipo, i.titulo, i.descripcion, i.estado, i.prioridad, i.tecnico, id, tecnicoLeido]
  );
  return rows[0];
};

exports.eliminar = async (id) => {
  const resultado = await pool.query('DELETE FROM incidencia WHERE id = $1', [id]);
  return resultado.rowCount > 0;
};