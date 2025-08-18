// src/services/asignacionService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/asignaciones/';
const getToken = () => localStorage.getItem('userToken');
const getConfig = () => ({ headers: { 'x-auth-token': getToken() } });

const getAllAsignaciones = async () => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

const createAsignacion = async (asignacionData) => {
  const response = await axios.post(API_URL, asignacionData, getConfig());
  return response.data;
};

const deleteAsignacion = async (id) => {
  const response = await axios.delete(API_URL + id, getConfig());
  return response.data;
};

const asignacionService = {
  getAllAsignaciones,
  createAsignacion,
  deleteAsignacion,
};

export default asignacionService;