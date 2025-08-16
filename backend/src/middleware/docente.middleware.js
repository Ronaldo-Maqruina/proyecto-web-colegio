// src/middleware/docente.middleware.js
exports.isDocente = (req, res, next) => {
  // El rol_id para Docente es 2
  if (req.user.rol !== 2) {
    return res.status(403).json({ msg: 'Acceso denegado. Se requiere rol de Docente.' });
  }
  next();
};