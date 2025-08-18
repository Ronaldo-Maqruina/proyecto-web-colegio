// src/services/seccionService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/secciones/';
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

// Obtener todas las secciones
const getAllSecciones = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

// Crear una nueva sección
const createSeccion = async (seccionData) => {
  const response = await axios.post(API_URL, seccionData, getConfig());
  return response.data;
};

// Actualizar una sección por ID
const updateSeccion = async (id, seccionData) => {
  const response = await axios.put(API_URL + id, seccionData, getConfig());
  return response.data;
};

// Borrar una sección por ID
const deleteSeccion = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

const seccionService = {
  getAllSecciones,
  createSeccion,
  updateSeccion,
  deleteSeccion,
};

export default seccionService; // <-- ¡ESTA LÍNEA ES LA