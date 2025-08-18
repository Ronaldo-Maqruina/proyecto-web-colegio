// backend/src/routes/docente.routes.js
const express = require('express');
const router = express.Router();
const { 
  createDocente, 
  getAllDocentes,
  updateDocente,
  deleteDocente,
  getMisAsignaciones, // <-- IMPORTA LA NUEVA FUNCIÓN
} = require('../controllers/docente.controller');

const authMiddleware = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/admin.middleware');
const { isDocente } = require('../middleware/docente.middleware'); // <-- IMPORTA EL MIDDLEWARE DE DOCENTE

// --- Rutas solo para Admins ---
router.route('/')
  .post([authMiddleware, isAdmin], createDocente)
  .get([authMiddleware, isAdmin], getAllDocentes);

router.route('/:id')
  .put([authMiddleware, isAdmin], updateDocente)
  .delete([authMiddleware, isAdmin], deleteDocente);

// --- Rutas solo para Docentes ---
router.route('/mis-asignaciones')
  .get([authMiddleware, isDocente], getMisAsignaciones); // <-- AÑADE LA NUEVA RUTA PROTEGIDA

module.exports = router;