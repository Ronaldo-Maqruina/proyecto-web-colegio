// src/routes/seccion.routes.js
const express = require('express');
const router = express.Router();
const seccionController = require('../controllers/seccion.controller');

router.post('/', seccionController.createSeccion);
router.get('/', seccionController.getAllSecciones);
router.put('/:id', seccionController.updateSeccion);
router.delete('/:id', seccionController.deleteSeccion);

module.exports = router;