// src/middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next) {
  // 1. Leer el token del header
  const token = req.header('x-auth-token');

  // 2. Verificar si no hay token
  if (!token) {
    return res.status(401).json({ msg: 'No hay token, permiso no válido' });
  }

  // 3. Validar el token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Añadimos el payload del token (que contiene user.id y user.rol) a la petición
    req.user = decoded.user;
    
    // Le decimos que continúe hacia el controlador
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token no es válido' });
  }
};