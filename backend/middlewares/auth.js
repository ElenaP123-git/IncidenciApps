const jwt = require('jsonwebtoken');

// 401: no sabemos quién eres
exports.verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Debes iniciar sesión' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET); // { id, rol, cif }
    next();
  } catch {
    res.status(401).json({ error: 'Sesión caducada o token no válido' });
  }
};

// 403: sabemos quién eres, pero tu rol no puede
exports.soloRol = (...roles) => (req, res, next) =>
  roles.includes(req.usuario.rol) ? next() : res.status(403).json({ error: 'No tienes permiso' });
