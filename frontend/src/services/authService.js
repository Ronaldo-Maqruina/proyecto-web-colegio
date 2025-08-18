// src/services/authService.js
import axios from 'axios';

// La URL base de nuestra API. En un proyecto real, esto estaría en una variable de entorno.
const API_URL = 'http://localhost:5000/api/auth/';

// Función para hacer login
const login = async (userData) => {
  // Hacemos una petición POST a la ruta /api/auth/login
  const response = await axios.post(API_URL + 'login', userData);

  // Si la petición es exitosa (recibimos un token), lo guardamos en el localStorage del navegador.
  if (response.data.token) {
    localStorage.setItem('userToken', response.data.token);
  }

  // Devolvemos la respuesta completa
  return response.data;
};

// Podríamos añadir más funciones aquí como register, logout, etc.

const authService = {
  login,
};

export default authService;