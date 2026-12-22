const repo = require('../repositories/tipos.repository');
const { ErrorApi } = require('../utils/errores');
const { validarId, validarTexto } = require('../utils/validar');

async function obtener(id, usuario) {
  const tipo = await repo.buscarPorId(validarId(id));
  if (!tipo || tipo.cif !== usuario.cif) throw new ErrorApi(404, 'Tipo de incidencia no encontrado');
  return tipo;
}

async function comprobarNombre(cif, nombre, idActual) {
  const otro = await repo.buscarPorNombre(cif, nombre);
  if (otro && otro.id !== idActual) throw new ErrorApi(409, 'Ya existe un tipo con ese nombre');
}

exports.obtener = obtener;
exports.listar = (usuario) => repo.listarPorEmpresa(usuario.cif);

exports.crear = async (datos = {}, usuario) => {
  const nombre = validarTexto(datos.nombre, 'nombre', 100);
  await comprobarNombre(usuario.cif, nombre);
  return repo.insertar(usuario.cif, nombre);
};

exports.modificar = async (id, datos = {}, usuario) => {
  const tipo = await obtener(id, usuario);
  const nombre = validarTexto(datos.nombre, 'nombre', 100);
  await comprobarNombre(usuario.cif, nombre, tipo.id);
  return repo.actualizar(tipo.id, nombre);
};

exports.eliminar = async (id, usuario) => {
  const tipo = await obtener(id, usuario);
  if (await repo.estaEnUso(tipo.id)) throw new ErrorApi(409, 'El tipo tiene incidencias: no se puede borrar');
  await repo.eliminar(tipo.id);
};
