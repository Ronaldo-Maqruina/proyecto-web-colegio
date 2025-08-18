// backend/src/routes/alumno.routes.js
const express = require('express');
const router = express.Router();
const { 
  createAlumno, 
  getAllAlumnos,
  updateAlumno,
  deleteAlumno,
  getMisCursos,
  getMiBoletinPorCurso
} = require('../controllers/alumno.controller');

const authMiddleware = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/admin.middleware');
const { isAlumno } = require('../middleware/alumno.middleware');

// --- Rutas de ADMIN ---
router.post('/', [authMiddleware, isAdmin], createAlumno);
router.put('/:id', [authMiddleware, isAdmin], updateAlumno);
router.delete('/:id', [authMiddleware, isAdmin], deleteAlumno);

// --- Ruta para ADMIN y DOCENTES ---
router.get('/', authMiddleware, getAllAlumnos);

// --- RUTAS EXCLUSIVAS PARA ALUMNOS ---
router.get('/mis-cursos', [authMiddleware, isAlumno], getMisCursos);
router.get('/mis-notas/:asignacion_id', [authMiddleware, isAlumno], getMiBoletinPorCurso);

module.exports = router;