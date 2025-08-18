// src/routes/reporte.routes.js
const express = require('express');
const router = express.Router();

// --- Importamos el Controlador ---
const { 
    generarReporteCalificaciones, 
    generarBoletinAlumno 
} = require('../controllers/reporte.controller');

// --- Importamos los Middlewares de Seguridad ---
const authMiddleware = require('../middleware/auth.middleware');
const { isDocente } = require('../middleware/docente.middleware');
const { isAlumno } = require('../middleware/alumno.middleware');


// --- DEFINICIÓN DE RUTAS ---

// @route   GET /api/reportes/calificaciones
// @desc    Genera el registro auxiliar en PDF para el docente.
// @access  Private (Solo para Docentes)
router.get(
    '/calificaciones', 
    [authMiddleware, isDocente], 
    generarReporteCalificaciones
);


// @route   GET /api/reportes/mi-boletin
// @desc    Genera el boletín de notas en PDF para el alumno logueado.
// @access  Private (Solo para Alumnos)
router.get(
    '/mi-boletin',
    [authMiddleware, isAlumno],
    generarBoletinAlumno
);


module.exports = router;