// src/services/promedioService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/promedios/';

// --- ¡ESTE BLOQUE PROBABLEMENTE FALTABA! ---
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({
  headers: {
    'x-auth-token': getToken(),
  },
});
// ------------------------------------------

const getPromediosByClase = async (asignacionId, bimestre) => {
    const params = { asignacion_id: asignacionId, bimestre };
    const response = await axios.get(API_URL, { ...getConfig(), params });
    return response.data;
};

const upsertPromedioObservacion = async (promedioData) => {
    const response = await axios.post(API_URL, promedioData, getConfig());
    return response.data;
};

const promedioService = { getPromediosByClase, upsertPromedioObservacion };
export default promedioService;