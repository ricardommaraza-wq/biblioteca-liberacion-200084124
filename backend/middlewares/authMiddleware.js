
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'clave_secreta_biblioteca_2026';

function verificarToken(req, res, next) {
  const autorizacion = req.headers.authorization;

  if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
    return res.status(401).json({
      ok: false,
      mensaje: 'Debes iniciar sesión'
    });
  }

  const token = autorizacion.split(' ')[1];

  try {
    const usuario = jwt.verify(token, JWT_SECRET);
    req.usuario = usuario;
    next();
  } catch (error) {
    return res.status(401).json({
      ok: false,
      mensaje: 'Token inválido o expirado'
    });
  }
}

function soloAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({
      ok: false,
      mensaje: 'Solo el administrador puede realizar esta acción'
    });
  }

  next();
}

module.exports = { verificarToken, soloAdmin, JWT_SECRET };
