// src/routes/grado.routes.js
const express = require('express');
const router = express.Router();
const gradoController = require('../controllers/grado.controller');

router.post('/', gradoController.createGrado);
router.get('/', gradoController.getAllGrados);
router.put('/:id', gradoController.updateGrado);
router.delete('/:id', gradoController.deleteGrado);

module.exports = router;