// src/pages/admin/AdminCursosPage.js
import React, { useState, useEffect } from 'react';
import cursoService from '../../services/cursoService';
import Modal from '../../components/Modal'; // Importa el componente Modal

const AdminCursosPage = () => {
  // Estado para la lista de cursos
  const [cursos, setCursos] = useState([]);
  // Estado para el valor del nuevo curso
  const [nombreCurso, setNombreCurso] = useState('');
  // Estado para mensajes de error o éxito
  const [message, setMessage] = useState('');

  // Estados para la edición
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCurso, setCurrentCurso] = useState(null);
  const [editedCursoName, setEditedCursoName] = useState('');

  // Cargar los cursos desde la API
  const fetchCursos = async () => {
    try {
      const data = await cursoService.getAllCursos();
      setCursos(data);
    } catch (error) {
      setMessage('Error al cargar los cursos');
      console.error(error);
    }
  };

  useEffect(() => {
    fetchCursos();
  }, []);

  // Crear un nuevo curso
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombreCurso) {
      setMessage('El nombre del curso no puede estar vacío');
      return;
    }
    try {
      await cursoService.createCurso({ nombre_curso: nombreCurso });
      setMessage('¡Curso creado exitosamente!');
      setNombreCurso('');
      fetchCursos();
    } catch (error) {
      setMessage('Error al crear el curso');
      console.error(error);
    }
  };

  // Borrar un curso
  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este curso?')) {
      try {
        await cursoService.deleteCurso(id);
        setMessage('Curso eliminado exitosamente');
        fetchCursos(); // Recargar la lista
      } catch (error) {
        // --- AQUÍ ESTÁ LA NUEVA LÓGICA ---
        // Revisamos si el error tiene una respuesta del servidor
        if (error.response && error.response.status === 500) {
          // Asumimos que un 500 en DELETE es por la restricción,
          // en un proyecto más grande, el backend debería devolver un código específico como 409 Conflict.
          setMessage('Error: No se puede eliminar el curso porque está en uso en una o más asignaciones. Por favor, elimine esas asignaciones primero.');
        } else {
          // Para otros errores (ej. de red), mostramos un mensaje genérico
          setMessage('Error al eliminar el curso. Intente de nuevo.');
        }
        console.error("Error detallado al eliminar:", error);
      }
    }
  };

  // Abrir el modal de edición
  const openEditModal = (curso) => {
    setCurrentCurso(curso);
    setEditedCursoName(curso.nombre_curso);
    setIsModalOpen(true);
  };

  // Cerrar el modal de edición
  const closeEditModal = () => {
    setIsModalOpen(false);
    setCurrentCurso(null);
    setEditedCursoName('');
  };

  // Actualizar el curso
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editedCursoName) {
      setMessage('El nombre del curso no puede estar vacío');
      return;
    }
    try {
      await cursoService.updateCurso(currentCurso.id, { nombre_curso: editedCursoName });
      setMessage('Curso actualizado exitosamente');
      closeEditModal();
      fetchCursos();
    } catch (error) {
      setMessage('Error al actualizar el curso');
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Gestión de Cursos</h1>

      {/* Formulario para añadir un nuevo curso */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4">Añadir Nuevo Curso</h2>
        <form onSubmit={handleSubmit}>
          <div className="flex items-center space-x-4">
            <input
              type="text"
              value={nombreCurso}
              onChange={(e) => setNombreCurso(e.target.value)}
              placeholder="Nombre del curso (ej. Física)"
              className="flex-grow shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Crear Curso
            </button>
          </div>
        </form>
        {message && <p className="mt-4 text-sm text-gray-600">{message}</p>}
      </div>

      {/* Tabla con la lista de cursos existentes */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Lista de Cursos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="w-1/4 text-left py-3 px-4 uppercase font-semibold text-sm">ID</th>
                <th className="w-1/2 text-left py-3 px-4 uppercase font-semibold text-sm">Nombre del Curso</th>
                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {cursos.map((curso) => (
                <tr key={curso.id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-4">{curso.id}</td>
                  <td className="py-3 px-4">{curso.nombre_curso}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => openEditModal(curso)}
                      className="text-sm bg-yellow-500 hover:bg-yellow-700 text-white py-1 px-2 rounded mr-2"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(curso.id)}
                      className="text-sm bg-red-500 hover:bg-red-700 text-white py-1 px-2 rounded"
                    >
                      Borrar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de edición */}
      <Modal isOpen={isModalOpen} onClose={closeEditModal} title="Editar Curso">
        <form onSubmit={handleUpdate}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Nombre del Curso</label>
            <input
              type="text"
              value={editedCursoName}
              onChange={(e) => setEditedCursoName(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={closeEditModal}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded mr-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCursosPage;