// src/routes/auth.routes.js

const express = require('express');
const router = express.Router();

// Importamos el controlador (AQUÍ ESTÁ LA CORRECCIÓN)
const { register, login, getLoggedInUser } = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Definimos la ruta para el registro
// POST api/auth/register
router.post('/register', register);

// Definimos la ruta para el login 
// POST api/auth/login
router.post('/login', login);

// Esta ruta está protegida. Primero pasará por authMiddleware y LUEGO por getLoggedInUser
router.get('/', authMiddleware, getLoggedInUser);

module.exports = router;