exports.isAlumno = (req, res, next) => {
  if (req.user.rol !== 3) {
    return res.status(403).json({ msg: 'Acceso denegado. Se requiere rol de Alumno.' });
  }
  next();
};