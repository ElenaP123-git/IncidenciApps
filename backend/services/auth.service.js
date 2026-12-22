const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarios = require('../repositories/usuarios.repository');
const { ErrorApi } = require('../utils/errores');
const { validarTexto } = require('../utils/validar');

exports.registrar = async (datos = {}) => {
  const cif = validarTexto(datos.cif_empresa, 'cif_empresa', 20);
  const nombre = validarTexto(datos.nombre, 'nombre', 150);
  const email = validarTexto(datos.email, 'email', 150).toLowerCase();
  const { password } = datos;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ErrorApi(400, 'El email no es válido');
  if (typeof password !== 'string' || password.length < 8) {
    throw new ErrorApi(400, 'La contraseña debe tener al menos 8 caracteres');
  }
  if (await usuarios.buscarPorEmail(email)) throw new ErrorApi(409, 'Ya existe un usuario con ese email');
  if (!(await usuarios.existeEmpresa(cif))) throw new ErrorApi(404, 'La empresa indicada no existe');

  const passwordHash = await bcrypt.hash(password, 10);
  // El rol lo fija el servidor: nadie puede registrarse como admin o técnico (RN-02)
  return usuarios.insertar({ cif, nombre, email, passwordHash, rol: 'trabajador' });
};

exports.login = async ({ email, password } = {}) => {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new ErrorApi(400, 'Email y contraseña son obligatorios');
  }
  const usuario = await usuarios.buscarPorEmail(email.trim().toLowerCase());
  const ok = usuario && (await bcrypt.compare(password, usuario.password_hash));
  if (!ok) throw new ErrorApi(401, 'Email o contraseña incorrectos'); // mismo mensaje en los dos casos

  const { id, rol, cif, nombre } = usuario;
  const token = jwt.sign({ id, rol, cif }, process.env.JWT_SECRET, { expiresIn: '2h' });
  return { token, usuario: { id, nombre, email: usuario.email, rol, cif } };
};

exports.yo = async ({ id }) => {
  const usuario = await usuarios.buscarPorId(id);
  if (!usuario) throw new ErrorApi(401, 'El usuario de la sesión ya no existe');
  return usuario;
};
