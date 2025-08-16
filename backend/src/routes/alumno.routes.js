// src/routes/alumno.routes.js
const express = require('express');
const router = express.Router();
const { 
  createAlumno, 
  getAllAlumnos,
  updateAlumno,
  deleteAlumno
} = require('../controllers/alumno.controller');

const authMiddleware = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/admin.middleware');

// Todas las rutas aquí son solo para Admins
router.use(authMiddleware, isAdmin);

// Rutas para /api/alumnos
router.route('/')
  .post(createAlumno)
  .get(getAllAlumnos);

// Rutas para /api/alumnos/:id (el :id es el ID del USUARIO)
router.route('/:id')
  .put(updateAlumno)
  .delete(deleteAlumno);

module.exports = router;