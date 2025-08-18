// src/pages/admin/AdminAlumnosPage.js
import React, { useState, useEffect } from 'react';
import alumnoService from '../../services/alumnoService';
import gradoService from '../../services/gradoService';
import seccionService from '../../services/seccionService';
import Modal from '../../components/Modal';

const AdminAlumnosPage = () => {
  const [alumnos, setAlumnos] = useState([]);
  const [grados, setGrados] = useState([]);
  const [secciones, setSecciones] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    id: null, nombre: '', apellido: '', email: '', password: '', 
    codigo_estudiante: '', grado_id: '', seccion_id: ''
  });

  // Función para cargar todos los datos necesarios
  const fetchData = async () => {
    try {
      const alumnosData = await alumnoService.getAllAlumnos();
      const gradosData = await gradoService.getAllGrados();
      const seccionesData = await seccionService.getAllSecciones();
      setAlumnos(alumnosData);
      setGrados(gradosData);
      setSecciones(seccionesData);
    } catch (error) {
      console.error("Error al cargar los datos iniciales", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (alumno = null) => {
    if (alumno) {
      setIsEditing(true);
      // Buscamos el grado_id y seccion_id correspondientes para el estado inicial
      const currentAlumno = alumnos.find(a => a.id === alumno.id);
      const currentGrado = grados.find(g => g.nombre_grado === currentAlumno.nombre_grado);
      const currentSeccion = secciones.find(s => s.nombre_seccion === currentAlumno.nombre_seccion);
      
      setFormData({
        id: alumno.id, nombre: alumno.nombre, apellido: alumno.apellido,
        email: alumno.email, password: '', codigo_estudiante: alumno.codigo_estudiante,
        grado_id: currentGrado ? currentGrado.id : '',
        seccion_id: currentSeccion ? currentSeccion.id : '',
      });
    } else {
      setIsEditing(false);
      setFormData({
        id: null, nombre: '', apellido: '', email: '', password: '',
        codigo_estudiante: '', grado_id: '', seccion_id: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        const { password, ...updateData } = formData;
        await alumnoService.updateAlumno(formData.id, updateData);
      } else {
        await alumnoService.createAlumno(formData);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error("Error al guardar alumno", error);
      alert(error.response?.data?.msg || 'Error al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro que quieres eliminar este alumno?')) {
      try {
        await alumnoService.deleteAlumno(id);
        fetchData();
      } catch (error) {
        console.error("Error al eliminar alumno", error);
        alert('Error: Este alumno podría tener notas registradas.');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Alumnos</h1>
        <button onClick={() => handleOpenModal()} className="bg-blue-500 text-white font-bold py-2 px-4 rounded">
          Matricular Alumno
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="text-left py-2">Nombre Completo</th>
              <th className="text-left py-2">Código</th>
              <th className="text-left py-2">Grado y Sección</th>
              <th className="text-left py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {alumnos.map(alumno => (
              <tr key={alumno.id} className="border-b">
                <td className="py-2">{alumno.nombre} {alumno.apellido}</td>
                <td className="py-2">{alumno.codigo_estudiante}</td>
                <td className="py-2">{alumno.nombre_grado} - {alumno.nombre_seccion}</td>
                <td className="py-2">
                  <button onClick={() => handleOpenModal(alumno)} className="bg-yellow-500 text-white py-1 px-3 rounded mr-2">Editar</button>
                  <button onClick={() => handleDelete(alumno.id)} className="bg-red-500 text-white py-1 px-3 rounded">Borrar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={isEditing ? 'Editar Alumno' : 'Matricular Alumno'}>
        <form onSubmit={handleSubmit}>
          <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" className="w-full p-2 mb-2 border rounded" required />
          <input name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Apellido" className="w-full p-2 mb-2 border rounded" required />
          <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="w-full p-2 mb-2 border rounded" required />
          <input name="codigo_estudiante" value={formData.codigo_estudiante} onChange={handleChange} placeholder="Código de Estudiante" className="w-full p-2 mb-2 border rounded" required />
          
          <select name="grado_id" value={formData.grado_id} onChange={handleChange} className="w-full p-2 mb-2 border rounded" required>
            <option value="">Selecciona un Grado</option>
            {grados.map(grado => <option key={grado.id} value={grado.id}>{grado.nombre_grado}</option>)}
          </select>

          <select name="seccion_id" value={formData.seccion_id} onChange={handleChange} className="w-full p-2 mb-2 border rounded" required>
            <option value="">Selecciona una Sección</option>
            {secciones.map(seccion => <option key={seccion.id} value={seccion.id}>{seccion.nombre_seccion}</option>)}
          </select>
          
          {!isEditing && (
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" className="w-full p-2 mb-2 border rounded" required />
          )}

          <div className="flex justify-end mt-4">
            <button type="button" onClick={handleCloseModal} className="bg-gray-500 text-white py-2 px-4 rounded mr-2">Cancelar</button>
            <button type="submit" className="bg-green-500 text-white py-2 px-4 rounded">Guardar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminAlumnosPage;