// src/routes/asignacion.routes.js
const express = require('express');
const router = express.Router();
const asignacionController = require('../controllers/asignacion.controller');

/**
 * @route   POST /api/asignaciones
 * @desc    Crear una nueva asignación
 */
router.post('/', asignacionController.createAsignacion);

/**
 * @route   GET /api/asignaciones
 * @desc    Obtener todas las asignaciones
 */
router.get('/', asignacionController.getAllAsignaciones);

/**
 * @route   PUT /api/asignaciones/:id
 * @desc    Actualizar una asignación por ID
 */
router.put('/:id', asignacionController.updateAsignacion);

/**
 * @route   DELETE /api/asignaciones/:id
 * @desc    Eliminar una asignación por ID
 */
router.delete('/:id', asignacionController.deleteAsignacion);

module.exports = router;