// src/services/docenteService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/docentes/';
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

/**
 * Obtener todos los docentes
 */
const getAllDocentes = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

/**
 * Crear un nuevo docente
 */
const createDocente = async (docenteData) => {
  const response = await axios.post(API_URL, docenteData, getConfig());
  return response.data;
};

/**
 * Actualizar un docente por ID
 */
const updateDocente = async (id, docenteData) => {
  const response = await axios.put(API_URL + id, docenteData, getConfig());
  return response.data;
};

/**
 * Eliminar un docente por ID
 */
const deleteDocente = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

/**
 * Obtener las asignaciones del docente autenticado
 * La URL completa será http://localhost:5000/api/docentes/mis-asignaciones
 */
const getMisAsignaciones = async () => {
  const response = await axios.get(API_URL + 'mis-asignaciones', getConfig());
  return response.data;
};

const docenteService = {
  getAllDocentes,
  createDocente,
  updateDocente,
  deleteDocente,
  getMisAsignaciones, // <-- Añade la nueva función a las exportaciones
};

export default docenteService; // <-- Exporta el servicio completo