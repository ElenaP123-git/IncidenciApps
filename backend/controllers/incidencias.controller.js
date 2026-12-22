const servicio = require('../services/incidencias.service');

exports.listar = async (req, res, next) => {
  try {
    const incidencias = await servicio.listar(req.query.cif_empresa);
    res.json(incidencias);
  } catch (err) { next(err); }
};

exports.obtener = async (req, res, next) => {
  try {
    const incidencia = await servicio.obtener(req.params.id);
    res.json(incidencia);
  } catch (err) { next(err); }
};

exports.crear = async (req, res, next) => {
  try {
    const nueva = await servicio.crear(req.body);
    res.status(201).json(nueva);
  } catch (err) { next(err); }
};

exports.modificar = async (req, res, next) => {
  try {
    const modificada = await servicio.modificar(req.params.id, req.body);
    res.json(modificada);
  } catch (err) { next(err); }
};

exports.borrar = async (req, res, next) => {
  try {
    await servicio.eliminar(req.params.id);
    res.json({ mensaje: 'Incidencia eliminada' });
  } catch (err) { next(err); }
};