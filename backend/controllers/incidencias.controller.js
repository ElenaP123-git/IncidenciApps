const servicio = require('../services/incidencias.service');

exports.listar = async (req, res) => res.json(await servicio.listar(req.usuario));
exports.obtener = async (req, res) => res.json(await servicio.obtener(req.params.id, req.usuario));
exports.deUsuario = async (req, res) => res.json(await servicio.listarDeUsuario(req.params.id, req.usuario));
exports.crear = async (req, res) => res.status(201).json(await servicio.crear(req.body, req.usuario));
exports.modificar = async (req, res) => res.json(await servicio.modificar(req.params.id, req.body, req.usuario));
exports.borrar = async (req, res) => {
  await servicio.eliminar(req.params.id, req.usuario);
  res.json({ mensaje: 'Incidencia eliminada' });
};
