// src/pages/admin/AdminAsignacionesPage.js
import React, { useState, useEffect } from 'react';
import asignacionService from '../../services/asignacionService';
import docenteService from '../../services/docenteService';
import cursoService from '../../services/cursoService';
import gradoService from '../../services/gradoService';
import seccionService from '../../services/seccionService';

const AdminAsignacionesPage = () => {
  // Estado para los datos de los desplegables
  const [docentes, setDocentes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [grados, setGrados] = useState([]);
  const [secciones, setSecciones] = useState([]);
  
  // Estado para la tabla de asignaciones
  const [asignaciones, setAsignaciones] = useState([]);
  
  // Estado para el formulario de nueva asignación
  const [formData, setFormData] = useState({
    docente_id: '',
    curso_id: '',
    grado_id: '',
    seccion_id: '',
  });

  // Carga todos los datos necesarios al montar el componente
  const fetchData = async () => {
    try {
      const [asignacionesData, docentesData, cursosData, gradosData, seccionesData] = await Promise.all([
        asignacionService.getAllAsignaciones(),
        docenteService.getAllDocentes(),
        cursoService.getAllCursos(),
        gradoService.getAllGrados(),
        seccionService.getAllSecciones(),
      ]);
      setAsignaciones(asignacionesData);
      // OJO: necesitamos el docente_id, no el usuario_id
      setDocentes(docentesData);
      setCursos(cursosData);
      setGrados(gradosData);
      setSecciones(seccionesData);
    } catch (error) {
      console.error("Error al cargar datos", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await asignacionService.createAsignacion(formData);
      fetchData(); // Recargar todo
      setFormData({ docente_id: '', curso_id: '', grado_id: '', seccion_id: '' });
    } catch (error) {
      console.error("Error al crear asignación", error);
      alert(error.response?.data?.msg || 'Error al crear la asignación');
    }
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro que quieres eliminar esta asignación?')) {
      try {
        await asignacionService.deleteAsignacion(id);
        fetchData();
      } catch (error) {
        console.error("Error al eliminar asignación", error);
      }
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Gestión de Asignaciones</h1>

      {/* Formulario de creación */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4">Nueva Asignación</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <select name="docente_id" value={formData.docente_id} onChange={handleChange} required className="p-2 border rounded">
            <option value="">Seleccionar Docente</option>
            {docentes.map(d => <option key={d.docente_id} value={d.docente_id}>{d.nombre} {d.apellido}</option>)}
          </select>
          <select name="curso_id" value={formData.curso_id} onChange={handleChange} required className="p-2 border rounded">
            <option value="">Seleccionar Curso</option>
            {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre_curso}</option>)}
          </select>
          <select name="grado_id" value={formData.grado_id} onChange={handleChange} required className="p-2 border rounded">
            <option value="">Seleccionar Grado</option>
            {grados.map(g => <option key={g.id} value={g.id}>{g.nombre_grado}</option>)}
          </select>
          <select name="seccion_id" value={formData.seccion_id} onChange={handleChange} required className="p-2 border rounded">
            <option value="">Seleccionar Sección</option>
            {secciones.map(s => <option key={s.id} value={s.id}>{s.nombre_seccion}</option>)}
          </select>
          <button type="submit" className="bg-blue-500 text-white font-bold py-2 px-4 rounded">Asignar</button>
        </form>
      </div>

      {/* Tabla de asignaciones existentes */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="text-left py-2">Docente</th>
              <th className="text-left py-2">Curso</th>
              <th className="text-left py-2">Clase</th>
              <th className="text-left py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {asignaciones.map(asig => (
              <tr key={asig.id} className="border-b">
                <td className="py-2">{asig.nombre_docente}</td>
                <td className="py-2">{asig.nombre_curso}</td>
                <td className="py-2">{asig.nombre_grado} - {asig.nombre_seccion}</td>
                <td className="py-2">
                  <button onClick={() => handleDelete(asig.id)} className="bg-red-500 text-white py-1 px-3 rounded">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAsignacionesPage;