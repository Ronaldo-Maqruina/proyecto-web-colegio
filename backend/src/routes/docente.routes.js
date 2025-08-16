// src/routes/docente.routes.js
const express = require('express');
const router = express.Router();
const { 
  createDocente, 
  getAllDocentes,
  updateDocente,
  deleteDocente
} = require('../controllers/docente.controller');

const authMiddleware = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/admin.middleware');

// Todas las rutas aquí son solo para Admins
router.use(authMiddleware, isAdmin);

// Rutas para /api/docentes
router.route('/')
  .post(createDocente)
  .get(getAllDocentes);

// Rutas para /api/docentes/:id (el :id es el ID del USUARIO)
router.route('/:id')
  .put(updateDocente)
  .delete(deleteDocente);

module.exports = router;