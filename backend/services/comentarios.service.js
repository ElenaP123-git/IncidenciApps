const repo = require('../repositories/comentarios.repository');
const incidencias = require('./incidencias.service');
const { ErrorApi } = require('../utils/errores');
const { validarId, validarTexto } = require('../utils/validar');

// Quien puede ver la incidencia puede ver y escribir en su hilo
exports.listar = async (idIncidencia, usuario) => {
  const incidencia = await incidencias.obtener(idIncidencia, usuario);
  return repo.listarPorIncidencia(incidencia.id);
};

exports.crear = async (idIncidencia, datos = {}, usuario) => {
  const incidencia = await incidencias.obtener(idIncidencia, usuario);
  return repo.insertar(incidencia.id, usuario.id, validarTexto(datos.texto, 'texto', 2000));
};

async function obtener(id, usuario) {
  const comentario = await repo.buscarPorId(validarId(id));
  if (!comentario) throw new ErrorApi(404, 'Comentario no encontrado');
  await incidencias.obtener(comentario.incidencia, usuario);
  return comentario;
}

exports.modificar = async (id, datos = {}, usuario) => {
  const comentario = await obtener(id, usuario);
  if (comentario.autor !== usuario.id) throw new ErrorApi(403, 'No tienes permiso: solo el autor puede editarlo');
  return repo.actualizar(comentario.id, validarTexto(datos.texto, 'texto', 2000));
};

exports.eliminar = async (id, usuario) => {
  const comentario = await obtener(id, usuario);
  if (comentario.autor !== usuario.id && usuario.rol !== 'admin') throw new ErrorApi(403, 'No tienes permiso');
  await repo.eliminar(comentario.id);
};
