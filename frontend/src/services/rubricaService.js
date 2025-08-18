// src/services/rubricaService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/rubricas/';

// --- ESTA PARTE ES CRUCIAL ---
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({
  headers: {
    'x-auth-token': getToken(),
  },
});
// ------------------------------

const getRubricasByClase = async (asignacionId, bimestre) => {
  const params = { asignacion_id: asignacionId, bimestre };
  // Asegúrate de pasar '{ ...getConfig(), params }' como segundo argumento
  const response = await axios.get(API_URL, { ...getConfig(), params });
  return response.data;
};

const createRubrica = async (rubricaData) => {
  // Asegúrate de pasar 'getConfig()' como tercer argumento
  const response = await axios.post(API_URL, rubricaData, getConfig());
  return response.data;
};

const updateRubrica = async (id, rubricaData) => {
  const response = await axios.put(API_URL + id, rubricaData, getConfig());
  return response.data;
};

const deleteRubrica = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

const rubricaService = { 
  getRubricasByClase, 
  createRubrica,
  updateRubrica,
  deleteRubrica
};

export default rubricaService;