// src/pages/admin/AdminDocentesPage.js
import React, { useState, useEffect } from 'react';
import docenteService from '../../services/docenteService';
import Modal from '../../components/Modal';

const AdminDocentesPage = () => {
  const [docentes, setDocentes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    especialidad: '',
  });

  const fetchDocentes = async () => {
    try {
      const data = await docenteService.getAllDocentes();
      setDocentes(data);
    } catch (error) {
      console.error("Error al cargar docentes", error);
    }
  };

  useEffect(() => {
    fetchDocentes();
  }, []);

  const handleOpenModal = (docente = null) => {
    if (docente) {
      setIsEditing(true);
      setFormData({
        id: docente.id, // ID de usuario
        nombre: docente.nombre,
        apellido: docente.apellido,
        email: docente.email,
        password: '', // La contraseña no se edita, se deja en blanco
        especialidad: docente.especialidad,
      });
    } else {
      setIsEditing(false);
      setFormData({ id: null, nombre: '', apellido: '', email: '', password: '', especialidad: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        // No enviamos la contraseña en la actualización
        const { password, ...updateData } = formData;
        await docenteService.updateDocente(formData.id, updateData);
      } else {
        await docenteService.createDocente(formData);
      }
      fetchDocentes();
      handleCloseModal();
    } catch (error) {
      console.error("Error al guardar docente", error);
      // Aquí podrías añadir un estado para mostrar el error en el modal
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro que quieres eliminar este docente?')) {
      try {
        await docenteService.deleteDocente(id);
        fetchDocentes();
      } catch (error) {
        console.error("Error al eliminar docente", error);
        alert('Error: Este docente podría tener asignaciones activas.');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Docentes</h1>
        <button onClick={() => handleOpenModal()} className="bg-blue-500 text-white font-bold py-2 px-4 rounded">
          Añadir Docente
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="text-left py-2">Nombre Completo</th>
              <th className="text-left py-2">Email</th>
              <th className="text-left py-2">Especialidad</th>
              <th className="text-left py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {docentes.map(docente => (
              <tr key={docente.id} className="border-b">
                <td className="py-2">{docente.nombre} {docente.apellido}</td>
                <td className="py-2">{docente.email}</td>
                <td className="py-2">{docente.especialidad}</td>
                <td className="py-2">
                  <button onClick={() => handleOpenModal(docente)} className="bg-yellow-500 text-white py-1 px-3 rounded mr-2">Editar</button>
                  <button onClick={() => handleDelete(docente.id)} className="bg-red-500 text-white py-1 px-3 rounded">Borrar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={isEditing ? 'Editar Docente' : 'Añadir Docente'}>
        <form onSubmit={handleSubmit}>
          {/* Form fields for nombre, apellido, email, especialidad, password (only on create) */}
          <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" className="w-full p-2 mb-2 border rounded" />
          <input name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Apellido" className="w-full p-2 mb-2 border rounded" />
          <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="w-full p-2 mb-2 border rounded" />
          <input name="especialidad" value={formData.especialidad} onChange={handleChange} placeholder="Especialidad" className="w-full p-2 mb-2 border rounded" />
          {!isEditing && (
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" className="w-full p-2 mb-2 border rounded" />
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

export default AdminDocentesPage;