const { ErrorApi } = require('./errores');

const MAX_ID = 2147483647;

exports.validarId = (valor, nombre = 'id') => {
  const texto = typeof valor === 'number' || typeof valor === 'string' ? String(valor) : '';
  const n = Number(texto);
  if (!/^\d+$/.test(texto) || n < 1 || n > MAX_ID) {
    throw new ErrorApi(400, `${nombre} debe ser un número entero positivo`);
  }
  return n;
};

exports.validarTexto = (valor, nombre, max) => {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ErrorApi(400, `${nombre} es obligatorio`);
  }
  if (max && valor.trim().length > max) {
    throw new ErrorApi(400, `${nombre} no puede superar ${max} caracteres`);
  }
  return valor.trim();
};
