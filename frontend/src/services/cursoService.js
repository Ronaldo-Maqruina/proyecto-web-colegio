// src/services/cursoService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/cursos/';

const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

// Obtener todos los cursos
const getAllCursos = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

// Crear un nuevo curso
const createCurso = async (cursoData) => {
  const response = await axios.post(API_URL, cursoData, getConfig());
  return response.data;
};

// --- AÑADE ESTAS DOS FUNCIONES ---

// Actualizar un curso por ID
const updateCurso = async (id, cursoData) => {
  const response = await axios.put(API_URL + id, cursoData, getConfig());
  return response.data;
};

// Borrar un curso por ID
const deleteCurso = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

const cursoService = {
  getAllCursos,
  createCurso,
  updateCurso, // <-- exporta
  deleteCurso, // <-- exporta
};

export default cursoService;