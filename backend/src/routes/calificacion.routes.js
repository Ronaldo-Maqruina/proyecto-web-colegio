// src/routes/calificacion.routes.js
const express = require('express');
const router = express.Router();
const { getCalificacionesByClase, upsertCalificacion } = require('../controllers/calificacion.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { isDocente } = require('../middleware/docente.middleware');

router.use(authMiddleware, isDocente);

router.route('/')
  .get(getCalificacionesByClase)
  .post(upsertCalificacion);
  
module.exports = router;