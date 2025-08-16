// src/routes/admin.routes.js
const express = require('express');
const router = express.Router();

// Importamos nuestros middlewares
const authMiddleware = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/admin.middleware');

// @desc    Ruta de prueba solo para administradores
// @route   GET /api/admin/test
// @access  Private (Admin)
router.get('/test', [authMiddleware, isAdmin], (req, res) => {
  res.json({ msg: `Bienvenido Admin ID: ${req.user.id}. Has accedido a una ruta protegida.` });
});

module.exports = router;