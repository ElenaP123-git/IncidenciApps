// backend/services/incidencias.service.js
const repo = require('../repositories/incidencias.repository');
const usuariosRepo = require('../repositories/usuarios.repository');
const tiposRepo = require('../repositories/tipos.repository');
const { ErrorApi } = require('../utils/errores');

const ESTADOS = ['pendiente', 'en_proceso', 'resuelta'];
const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
const MAX_ID = 2147483647;

function validarId(valor, nombre) {
  const texto = typeof valor === 'number' || typeof valor === 'string' ? String(valor) : '';
  const n = Number(texto);
  if (!/^\d+$/.test(texto) || n < 1 || n > MAX_ID) {
    throw new ErrorApi(400, `${nombre} debe ser un número entero positivo`);
  }
  return n;
}

function validarTexto(valor, nombre, max) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ErrorApi(400, `${nombre} es obligatorio`);
  }
  if (max && valor.trim().length > max) {
    throw new ErrorApi(400, `${nombre} no puede superar ${max} caracteres`);
  }
  return valor.trim();
}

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

exports.listar = async (cifEmpresa) => {
  const cif = validarTexto(cifEmpresa, 'cif_empresa', 20);
  return repo.listarPorEmpresa(cif);
};

exports.obtener = async (id) => {
  const incidencia = await repo.buscarPorId(validarId(id, 'id'));
  if (!incidencia) throw new ErrorApi(404, 'Incidencia no encontrada');
  return incidencia;
};

exports.crear = async (datos = {}) => {
  // Datos obligatorios
  const cifEmpresa = validarTexto(datos.cif_empresa, 'cif_empresa', 20);
  const creador = validarId(datos.creador, 'creador');
  const tipo = validarId(datos.tipo, 'tipo');
  const titulo = validarTexto(datos.titulo, 'titulo', 150);
  const descripcion = validarTexto(datos.descripcion, 'descripcion');
  const prioridad = datos.prioridad ?? 'media';
  validarPrioridad(prioridad);

  const usuario = await usuariosRepo.buscarPorId(creador);
  if (!usuario) throw new ErrorApi(400, 'El creador indicado no existe');
  if (usuario.rol !== 'trabajador') {
    throw new ErrorApi(400, 'Solo un usuario con rol trabajador puede crear incidencias (RN-03)');
  }

  if (usuario.cif !== cifEmpresa) {
    throw new ErrorApi(400, 'El creador no pertenece a la empresa indicada (RN-01)');
  }
  const tipoIncidencia = await tiposRepo.buscarPorId(tipo);
  if (!tipoIncidencia) throw new ErrorApi(400, 'El tipo de incidencia indicado no existe');
  if (tipoIncidencia.cif !== cifEmpresa) {
    throw new ErrorApi(400, 'El tipo de incidencia no pertenece a la empresa indicada (RN-01)');
  }

  return repo.insertar({ cif_empresa: cifEmpresa, creador, tipo, titulo, descripcion, prioridad });
};

exports.modificar = async (id, datos = {}) => {
  const idIncidencia = validarId(id, 'id');
  const actual = await repo.buscarPorId(idIncidencia);
  if (!actual) throw new ErrorApi(404, 'Incidencia no encontrada');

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

  return repo.actualizar(idIncidencia, nueva);
};

exports.eliminar = async (id) => {
  const borrada = await repo.eliminar(validarId(id, 'id'));
  if (!borrada) throw new ErrorApi(404, 'Incidencia no encontrada');
};