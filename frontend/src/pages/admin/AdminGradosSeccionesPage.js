import React, { useState, useEffect } from 'react';
import gradoService from '../../services/gradoService';
import seccionService from '../../services/seccionService';
import Modal from '../../components/Modal';

const AdminGradosSeccionesPage = () => {
  // Estados para Grados
  const [grados, setGrados] = useState([]);
  const [nombreGrado, setNombreGrado] = useState('');
  const [messageGrado, setMessageGrado] = useState('');

  // Estados para edición de Grado
  const [isGradoModalOpen, setIsGradoModalOpen] = useState(false);
  const [currentGrado, setCurrentGrado] = useState(null);
  const [editedGradoName, setEditedGradoName] = useState('');

  // Estados para Secciones
  const [secciones, setSecciones] = useState([]);
  const [nombreSeccion, setNombreSeccion] = useState('');
  const [messageSeccion, setMessageSeccion] = useState('');

  // Estados para edición de Sección
  const [isSeccionModalOpen, setIsSeccionModalOpen] = useState(false);
  const [currentSeccion, setCurrentSeccion] = useState(null);
  const [editedSeccionName, setEditedSeccionName] = useState('');

  // --- Lógica para Grados ---
  const fetchGrados = async () => {
    try {
      const data = await gradoService.getAllGrados();
      setGrados(data);
    } catch (error) {
      setMessageGrado('Error al cargar grados');
      console.error("Error al cargar grados:", error);
    }
  };

  const handleGradoSubmit = async (e) => {
    e.preventDefault();
    if (!nombreGrado) {
      setMessageGrado('El nombre del grado no puede estar vacío');
      return;
    }
    try {
      await gradoService.createGrado({ nombre_grado: nombreGrado });
      setNombreGrado('');
      setMessageGrado('¡Grado creado exitosamente!');
      fetchGrados();
    } catch (error) {
      setMessageGrado('Error al crear grado');
      console.error("Error al crear grado:", error);
    }
  };

  const handleGradoDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este grado?')) {
      try {
        await gradoService.deleteGrado(id);
        setMessageGrado('Grado eliminado exitosamente');
        fetchGrados();
      } catch (error) {
        if (error.response && error.response.status === 500) {
          setMessageGrado('Error: No se puede eliminar el grado porque está en uso en una o más asignaciones. Por favor, elimine esas asignaciones primero.');
        } else {
          setMessageGrado('Error al eliminar el grado. Intente de nuevo.');
        }
        console.error("Error detallado al eliminar grado:", error);
      }
    }
  };

  const openGradoEditModal = (grado) => {
    setCurrentGrado(grado);
    setEditedGradoName(grado.nombre_grado);
    setIsGradoModalOpen(true);
  };

  const closeGradoEditModal = () => {
    setIsGradoModalOpen(false);
    setCurrentGrado(null);
    setEditedGradoName('');
  };

  const handleGradoUpdate = async (e) => {
    e.preventDefault();
    if (!editedGradoName) {
      setMessageGrado('El nombre del grado no puede estar vacío');
      return;
    }
    try {
      await gradoService.updateGrado(currentGrado.id, { nombre_grado: editedGradoName });
      setMessageGrado('Grado actualizado exitosamente');
      closeGradoEditModal();
      fetchGrados();
    } catch (error) {
      setMessageGrado('Error al actualizar el grado');
      console.error(error);
    }
  };

  // --- Lógica para Secciones ---
  const fetchSecciones = async () => {
    try {
      const data = await seccionService.getAllSecciones();
      setSecciones(data);
    } catch (error) {
      setMessageSeccion('Error al cargar secciones');
      console.error("Error al cargar secciones:", error);
    }
  };

  const handleSeccionSubmit = async (e) => {
    e.preventDefault();
    if (!nombreSeccion) {
      setMessageSeccion('El nombre de la sección no puede estar vacío');
      return;
    }
    try {
      await seccionService.createSeccion({ nombre_seccion: nombreSeccion });
      setNombreSeccion('');
      setMessageSeccion('¡Sección creada exitosamente!');
      fetchSecciones();
    } catch (error) {
      setMessageSeccion('Error al crear sección');
      console.error("Error al crear sección:", error);
    }
  };

  const handleSeccionDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta sección?')) {
      try {
        await seccionService.deleteSeccion(id);
        setMessageSeccion('Sección eliminada exitosamente');
        fetchSecciones();
      } catch (error) {
        if (error.response && error.response.status === 500) {
          setMessageSeccion('Error: No se puede eliminar la sección porque está en uso en una o más asignaciones. Por favor, elimine esas asignaciones primero.');
        } else {
          setMessageSeccion('Error al eliminar la sección. Intente de nuevo.');
        }
        console.error("Error detallado al eliminar sección:", error);
      }
    }
  };

  const openSeccionEditModal = (seccion) => {
    setCurrentSeccion(seccion);
    setEditedSeccionName(seccion.nombre_seccion);
    setIsSeccionModalOpen(true);
  };

  const closeSeccionEditModal = () => {
    setIsSeccionModalOpen(false);
    setCurrentSeccion(null);
    setEditedSeccionName('');
  };

  const handleSeccionUpdate = async (e) => {
    e.preventDefault();
    if (!editedSeccionName) {
      setMessageSeccion('El nombre de la sección no puede estar vacío');
      return;
    }
    try {
      await seccionService.updateSeccion(currentSeccion.id, { nombre_seccion: editedSeccionName });
      setMessageSeccion('Sección actualizada exitosamente');
      closeSeccionEditModal();
      fetchSecciones();
    } catch (error) {
      setMessageSeccion('Error al actualizar la sección');
      console.error(error);
    }
  };

  // Cargar datos iniciales
  useEffect(() => {
    fetchGrados();
    fetchSecciones();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Gestión de Grados y Secciones</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Columna de Grados */}
        <div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Grados</h2>
            <form onSubmit={handleGradoSubmit} className="mb-4">
              <input
                type="text"
                value={nombreGrado}
                onChange={(e) => setNombreGrado(e.target.value)}
                placeholder="Ej: 5to de Primaria"
                className="shadow border rounded w-full py-2 px-3"
              />
              <button type="submit" className="mt-2 w-full bg-blue-500 text-white font-bold py-2 px-4 rounded">
                Añadir Grado
              </button>
            </form>
            {messageGrado && <p className="mb-2 text-sm text-gray-600">{messageGrado}</p>}
            <ul>
              {grados.map(g => (
                <li key={g.id} className="border-b py-2 flex justify-between items-center">
                  <span>{g.nombre_grado}</span>
                  <div>
                    <button
                      onClick={() => openGradoEditModal(g)}
                      className="text-sm bg-yellow-500 hover:bg-yellow-700 text-white py-1 px-2 rounded mr-2"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleGradoDelete(g.id)}
                      className="text-sm bg-red-500 hover:bg-red-700 text-white py-1 px-2 rounded"
                    >
                      Borrar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Columna de Secciones */}
        <div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Secciones</h2>
            <form onSubmit={handleSeccionSubmit} className="mb-4">
              <input
                type="text"
                value={nombreSeccion}
                onChange={(e) => setNombreSeccion(e.target.value)}
                placeholder="Ej: C"
                className="shadow border rounded w-full py-2 px-3"
              />
              <button type="submit" className="mt-2 w-full bg-blue-500 text-white font-bold py-2 px-4 rounded">
                Añadir Sección
              </button>
            </form>
            {messageSeccion && <p className="mb-2 text-sm text-gray-600">{messageSeccion}</p>}
            <ul>
              {secciones.map(s => (
                <li key={s.id} className="border-b py-2 flex justify-between items-center">
                  <span>{s.nombre_seccion}</span>
                  <div>
                    <button
                      onClick={() => openSeccionEditModal(s)}
                      className="text-sm bg-yellow-500 hover:bg-yellow-700 text-white py-1 px-2 rounded mr-2"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleSeccionDelete(s.id)}
                      className="text-sm bg-red-500 hover:bg-red-700 text-white py-1 px-2 rounded"
                    >
                      Borrar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Modal de edición para Grado */}
      <Modal isOpen={isGradoModalOpen} onClose={closeGradoEditModal} title="Editar Grado">
        <form onSubmit={handleGradoUpdate}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Nombre del Grado</label>
            <input
              type="text"
              value={editedGradoName}
              onChange={(e) => setEditedGradoName(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={closeGradoEditModal}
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

      {/* Modal de edición para Sección */}
      <Modal isOpen={isSeccionModalOpen} onClose={closeSeccionEditModal} title="Editar Sección">
        <form onSubmit={handleSeccionUpdate}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Nombre de la Sección</label>
            <input
              type="text"
              value={editedSeccionName}
              onChange={(e) => setEditedSeccionName(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={closeSeccionEditModal}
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

export default AdminGradosSeccionesPage;