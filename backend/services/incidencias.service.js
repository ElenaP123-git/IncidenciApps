// backend/services/incidencias.service.js
const repo = require('../repositories/incidencias.repository');
const usuariosRepo = require('../repositories/usuarios.repository');
const tiposRepo = require('../repositories/tipos.repository');
const { ErrorApi } = require('../utils/errores');
const { validarId, validarTexto } = require('../utils/validar');

const ESTADOS = ['pendiente', 'en_proceso', 'resuelta'];
const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];

function validarPrioridad(valor) {
  if (!PRIORIDADES.includes(valor)) {
    throw new ErrorApi(400, `La prioridad debe ser una de: ${PRIORIDADES.join(', ')}`);
  }
}

function validarEstado(valor) {
  if (!ESTADOS.includes(valor)) {
    throw new ErrorApi(400, `El estado debe ser uno de: ${ESTADOS.join(', ')}`);
  }
}

// Devuelve la incidencia solo si el usuario puede verla
async function obtenerVisible(id, usuario) {
  const incidencia = await repo.buscarPorId(validarId(id, 'id'));
  // RN-01: la de otra empresa responde 404 para no revelar que existe
  if (!incidencia || incidencia.cif_empresa !== usuario.cif) {
    throw new ErrorApi(404, 'Incidencia no encontrada');
  }
  if (usuario.rol === 'trabajador' && incidencia.creador !== usuario.id) {
    throw new ErrorApi(403, 'No tienes permiso: la incidencia es de otro usuario');
  }
  return incidencia;
}

exports.obtener = obtenerVisible;

// La empresa sale del token, nunca de lo que mande el cliente
exports.listar = (usuario) =>
  repo.listarPorEmpresa(usuario.cif, usuario.rol === 'trabajador' ? usuario.id : null);

exports.listarDeUsuario = async (idUsuario, usuario) => {
  const id = validarId(idUsuario, 'id');
  if (id !== usuario.id && usuario.rol !== 'admin') throw new ErrorApi(403, 'No tienes permiso');
  const buscado = await usuariosRepo.buscarPorId(id);
  if (!buscado || buscado.cif !== usuario.cif) throw new ErrorApi(404, 'Usuario no encontrado');
  return repo.listarPorEmpresa(usuario.cif, id);
};

exports.crear = async (datos = {}, usuario) => {
  const cifEmpresa = usuario.cif;
  const creador = usuario.id;
  // Datos obligatorios
  const tipo = validarId(datos.tipo, 'tipo');
  const titulo = validarTexto(datos.titulo, 'titulo', 150);
  const descripcion = validarTexto(datos.descripcion, 'descripcion');
  const prioridad = datos.prioridad ?? 'media';
  validarPrioridad(prioridad);

  const tipoIncidencia = await tiposRepo.buscarPorId(tipo);
  if (!tipoIncidencia) throw new ErrorApi(400, 'El tipo de incidencia indicado no existe');
  if (tipoIncidencia.cif !== cifEmpresa) {
    throw new ErrorApi(400, 'El tipo de incidencia no pertenece a la empresa indicada (RN-01)');
  }

  return repo.insertar({ cif_empresa: cifEmpresa, creador, tipo, titulo, descripcion, prioridad });
};

// Qué puede cambiar cada rol (RN-05 incluida)
function comprobarPermisos(actual, datos, usuario) {
  if (usuario.rol === 'admin') return;
  const prohibido = (mensaje) => { throw new ErrorApi(403, `No tienes permiso: ${mensaje}`); };

  if (usuario.rol === 'trabajador') {
    if ('estado' in datos || 'tecnico' in datos) prohibido('no puedes cambiar el estado ni el técnico (RN-05)');
    if (actual.estado !== 'pendiente') prohibido('solo puedes editar incidencias pendientes');
    return;
  }

  // Técnico: se autoasigna las libres y trabaja sobre las suyas
  const esSuya = actual.tecnico === usuario.id;
  const seLaAsigna = actual.tecnico === null && Number(datos.tecnico) === usuario.id;
  if (!esSuya && !seLaAsigna) prohibido('la incidencia no está asignada a ti');
  if ('tecnico' in datos && datos.tecnico !== null && Number(datos.tecnico) !== usuario.id) {
    prohibido('solo un administrador asigna a otro técnico');
  }
  if ('titulo' in datos || 'descripcion' in datos || 'tipo' in datos) {
    prohibido('el técnico no edita los datos del ticket');
  }
}

exports.modificar = async (id, datos = {}, usuario) => {
  const actual = await obtenerVisible(id, usuario);
  const idIncidencia = actual.id;
  comprobarPermisos(actual, datos, usuario);

  const CAMPOS = ['titulo', 'descripcion', 'tipo', 'prioridad', 'estado', 'tecnico'];
  if (!CAMPOS.some((campo) => campo in datos)) {
    throw new ErrorApi(400, `Indica al menos un campo a modificar: ${CAMPOS.join(', ')}`);
  }

  const nueva = {
    titulo: actual.titulo,
    descripcion: actual.descripcion,
    tipo: actual.tipo,
    prioridad: actual.prioridad,
    estado: actual.estado,
    tecnico: actual.tecnico,
  };

  if ('titulo' in datos) nueva.titulo = validarTexto(datos.titulo, 'titulo', 150);
  if ('descripcion' in datos) nueva.descripcion = validarTexto(datos.descripcion, 'descripcion');
  if ('prioridad' in datos) {
    validarPrioridad(datos.prioridad);
    nueva.prioridad = datos.prioridad;
  }

  // RN-01: el tipo debe ser de la empresa de la incidencia
  if ('tipo' in datos) {
    nueva.tipo = validarId(datos.tipo, 'tipo');
    const tipoIncidencia = await tiposRepo.buscarPorId(nueva.tipo);
    if (!tipoIncidencia) throw new ErrorApi(400, 'El tipo de incidencia indicado no existe');
    if (tipoIncidencia.cif !== actual.cif_empresa) {
      throw new ErrorApi(400, 'El tipo de incidencia no pertenece a la empresa de la incidencia (RN-01)');
    }
  }

  if ('tecnico' in datos) {
    if (datos.tecnico === null) {
      nueva.tecnico = null;
    } else {
      nueva.tecnico = validarId(datos.tecnico, 'tecnico');
      const tecnico = await usuariosRepo.buscarPorId(nueva.tecnico);
      if (!tecnico) throw new ErrorApi(400, 'El técnico indicado no existe');
      if (tecnico.cif !== actual.cif_empresa) {
        throw new ErrorApi(400, 'El técnico no pertenece a la empresa de la incidencia (RN-01)');
      }
      if (tecnico.rol !== 'tecnico') {
        throw new ErrorApi(400, 'Una incidencia solo puede asignarse a un usuario con rol técnico (RN-04)');
      }
    }
  }

  if ('estado' in datos) {
    validarEstado(datos.estado);
    nueva.estado = datos.estado;
  } else if (nueva.tecnico === null) {
    nueva.estado = 'pendiente';
  } else if (actual.estado === 'pendiente') {
    nueva.estado = 'en_proceso';
  }

  if (nueva.tecnico === null && nueva.estado !== 'pendiente') {
    throw new ErrorApi(400, 'Una incidencia sin técnico solo puede estar pendiente (RN-06)');
  }
  if (nueva.tecnico !== null && nueva.estado === 'pendiente') {
    throw new ErrorApi(400, 'Una incidencia con técnico no puede estar pendiente (RN-06)');
  }

  const guardada = await repo.actualizar(idIncidencia, nueva, actual.tecnico);
  if (!guardada) throw new ErrorApi(409, 'La incidencia ha cambiado mientras la editabas. Recarga la lista');
  return guardada;
};

exports.eliminar = async (id, usuario) => {
  const incidencia = await obtenerVisible(id, usuario);
  await repo.eliminar(incidencia.id);
};