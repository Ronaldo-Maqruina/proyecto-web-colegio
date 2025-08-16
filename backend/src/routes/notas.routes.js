// src/routes/notas.routes.js
const express = require('express');
const router = express.Router();
const { getAlumnosPorClase, upsertNota } = require('../controllers/notas.controller');

const authMiddleware = require('../middleware/auth.middleware');
const { isDocente } = require('../middleware/docente.middleware');

// Todas estas rutas son solo para Docentes
router.use(authMiddleware, isDocente);

// Rutas
router.get('/clase', getAlumnosPorClase);
router.post('/', upsertNota);

module.exports = router;