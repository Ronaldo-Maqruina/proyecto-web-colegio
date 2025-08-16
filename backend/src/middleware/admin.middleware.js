// src/middleware/admin.middleware.js

exports.isAdmin = (req, res, next) => {
  // OJO: Este middleware DEBE ejecutarse DESPUÉS del middleware de autenticación,
  // porque necesita que req.user ya exista.

  // El rol_id para Administrador es 1 (según nuestro INSERT en database.sql)
  if (req.user.rol !== 1) {
    return res.status(403).json({ msg: 'Acceso denegado. Se requiere rol de Administrador.' });
  }

  // Si el rol es correcto, dejamos pasar.
  next();
};