const pool = require('../db');

const una = async (sql, valores) => (await pool.query(sql, valores)).rows[0];

exports.listarPorEmpresa = async (cif) =>
  (await pool.query('SELECT id, cif, nombre FROM tipo_incidencia WHERE cif = $1 ORDER BY nombre', [cif])).rows;

exports.buscarPorId = (id) => una('SELECT id, cif, nombre FROM tipo_incidencia WHERE id = $1', [id]);

exports.buscarPorNombre = (cif, nombre) =>
  una('SELECT id FROM tipo_incidencia WHERE cif = $1 AND lower(nombre) = lower($2)', [cif, nombre]);

exports.insertar = (cif, nombre) =>
  una('INSERT INTO tipo_incidencia (cif, nombre) VALUES ($1, $2) RETURNING *', [cif, nombre]);

exports.actualizar = (id, nombre) =>
  una('UPDATE tipo_incidencia SET nombre = $1 WHERE id = $2 RETURNING *', [nombre, id]);

exports.estaEnUso = async (id) =>
  (await pool.query('SELECT 1 FROM incidencia WHERE tipo = $1 LIMIT 1', [id])).rowCount > 0;

exports.eliminar = (id) => pool.query('DELETE FROM tipo_incidencia WHERE id = $1', [id]);
