// src/services/calificacionService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/calificaciones/';

// --- ESTA PARTE ES LA CLAVE DE LA AUTENTICACIÓN ---
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({
  headers: {
    'x-auth-token': getToken(),
  },
});
// ----------------------------------------------------

const getCalificacionesByClase = async (asignacionId, bimestre) => {
    const params = { asignacion_id: asignacionId, bimestre };
    // ¡AQUÍ ESTÁ LA CORRECCIÓN!
    // Pasamos un objeto que combina la configuración del token Y los parámetros
    const response = await axios.get(API_URL, { ...getConfig(), params });
    return response.data;
};

const upsertCalificacion = async (calificacionData) => {
    // La función de guardar también necesita el token
    const response = await axios.post(API_URL, calificacionData, getConfig());
    return response.data;
};

const calificacionService = { getCalificacionesByClase, upsertCalificacion };
export default calificacionService;