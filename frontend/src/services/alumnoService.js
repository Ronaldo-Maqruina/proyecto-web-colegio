// src/services/alumnoService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/alumnos/';
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

const getAllAlumnos = async (asignacionId = null) => {
  let url = API_URL;
  const config = getConfig();
  if (asignacionId) {
    config.params = { asignacion_id: asignacionId };
  }
  const response = await axios.get(url, config);
  return response.data;
};

const createAlumno = async (alumnoData) => { /* ... Tu código ... */ };
const updateAlumno = async (id, alumnoData) => { /* ... Tu código ... */ };
const deleteAlumno = async (id) => { /* ... Tu código ... */ };

const getMisCursos = async () => {
  const response = await axios.get(API_URL + 'mis-cursos', getConfig());
  return response.data;
};

const getMiBoletinPorCurso = async (asignacionId) => {
  const response = await axios.get(API_URL + `mis-notas/${asignacionId}`, getConfig());
  return response.data;
};

const alumnoService = {
  getAllAlumnos,
  createAlumno,
  updateAlumno,
  deleteAlumno,
  getMisCursos,
  getMiBoletinPorCurso,
};

export default alumnoService;