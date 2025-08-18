import axios from 'axios';

const API_URL = 'http://localhost:5000/api/grados/';
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

// Obtener todos los grados
const getAllGrados = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

// Crear un nuevo grado
const createGrado = async (gradoData) => {
  const response = await axios.post(API_URL, gradoData, getConfig());
  return response.data;
};

// Actualizar un grado por ID
const updateGrado = async (id, gradoData) => {
  const response = await axios.put(API_URL + id, gradoData, getConfig());
  return response.data;
};

// Borrar un grado por ID
const deleteGrado = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

const gradoService = {
  getAllGrados,
  createGrado,
  updateGrado,
  deleteGrado,
};

export default gradoService; // <-- ¡ESTA LÍNEA ES LA