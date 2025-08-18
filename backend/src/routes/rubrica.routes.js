// src/routes/rubrica.routes.js
const express = require('express');
const router = express.Router();
const { 
  getRubricasByClase, 
  createRubrica,
  updateRubrica,
  deleteRubrica
} = require('../controllers/rubrica.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { isDocente } = require('../middleware/docente.middleware');

// Todas estas rutas son para docentes
router.use(authMiddleware, isDocente);

router.route('/')
  .get(getRubricasByClase)
  .post(createRubrica);

router.route('/:id')
  .put(updateRubrica)
  .delete(deleteRubrica);

module.exports = router;