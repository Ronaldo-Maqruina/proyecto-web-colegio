// src/middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next) {
  // 1. Intentar obtener el token del header (método principal)
  let token = req.header('x-auth-token');

  // 2. Si no hay token en el header, intentar obtenerlo de los query params (para descargas)
  if (!token && req.query.token) {
    token = req.query.token;
  }

  // 3. Verificar si no hay token
  if (!token) {
    return res.status(401).json({ msg: 'No hay token, permiso no válido' });
  }

  // 4. Validar el token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token no es válido' });
  }
};