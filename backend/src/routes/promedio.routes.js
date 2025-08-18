// src/routes/promedio.routes.js
const express = require('express');
const router = express.Router();

// Controladores
const {
  getPromediosByClase,
  upsertPromedioObservacion
} = require('../controllers/promedio.controller');

// Middlewares
const authMiddleware = require('../middleware/auth.middleware');
// const isDocente = require('../middleware/isDocente.middleware'); // Descomentar si se necesita

// Aplicar middlewares
router.use(authMiddleware);
// router.use(isDocente); // Descomentar para restringir solo a docentes

// Configuración de rutas
router.route('/')
  .get(getPromediosByClase)
  .post(upsertPromedioObservacion);

module.exports = router;