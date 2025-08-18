// src/pages/docente/GestionarRubricasPage.js
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import docenteService from '../../services/docenteService';
import rubricaService from '../../services/rubricaService';
import Modal from '../../components/Modal';
import EditRubricaForm from '../../components/EditRubricaForm';

const GestionarRubricasPage = () => {
  const [misAsignaciones, setMisAsignaciones] = useState([]);
  const [selectedAsignacionId, setSelectedAsignacionId] = useState('');
  const [selectedBimestre, setSelectedBimestre] = useState(1);
  const [rubricas, setRubricas] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRubrica, setCurrentRubrica] = useState(null);
  const navigate = useNavigate();

  const fetchAsignaciones = () => {
    docenteService.getMisAsignaciones().then(setMisAsignaciones).catch(err => console.error(err));
  };
  
  const fetchRubricas = () => {
    if (selectedAsignacionId) {
      rubricaService.getRubricasByClase(selectedAsignacionId, selectedBimestre).then(setRubricas).catch(err => console.error(err));
    } else {
      setRubricas([]);
    }
  };

  useEffect(fetchAsignaciones, []);
  useEffect(fetchRubricas, [selectedAsignacionId, selectedBimestre]);

  const pesoTotal = useMemo(() => rubricas.reduce((total, r) => total + parseFloat(r.peso), 0), [rubricas]);

  const handleCrearRubrica = async (e) => {
    e.preventDefault();
    const nombre = e.target.nombre.value;
    const peso = parseFloat(e.target.peso.value);
    if (pesoTotal + peso > 1.0) {
      alert('Error: La suma de los pesos no puede exceder el 100%.');
      return;
    }
    await rubricaService.createRubrica({ nombre, peso, asignacion_id: selectedAsignacionId, bimestre: selectedBimestre });
    fetchRubricas();
    e.target.reset();
  };

  const openEditModal = (rubrica) => {
    setCurrentRubrica(rubrica);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setIsModalOpen(false);
    setCurrentRubrica(null);
  };

  const handleUpdateRubrica = async (id, updatedData) => {
    try {
      await rubricaService.updateRubrica(id, {
        nombre: updatedData.nombre,
        peso: parseFloat(updatedData.peso)
      });
      closeEditModal();
      fetchRubricas();
    } catch (error) {
      console.error("Error al actualizar la rúbrica", error);
      alert("Error al actualizar. Verifique los datos.");
    }
  };
  
  const handleDeleteRubrica = async (id) => {
    if (window.confirm('¿Eliminar esta rúbrica? Las calificaciones asociadas se perderán.')) {
      await rubricaService.deleteRubrica(id);
      fetchRubricas();
    }
  };

  const irACalificar = () => {
    if (Math.abs(pesoTotal - 1.0) > 0.001) {
      if (!window.confirm(`Advertencia: La suma de los pesos es ${(pesoTotal * 100).toFixed(0)}%, no 100%. ¿Desea continuar?`)) {
        return;
      }
    }
    navigate(`/docente/calificar/${selectedAsignacionId}/bimestre/${selectedBimestre}`);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Configurar Calificaciones</h1>
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex space-x-4">
        <select value={selectedAsignacionId} onChange={e => setSelectedAsignacionId(e.target.value)} className="p-2 border rounded w-full">
          <option value="">Seleccionar Clase</option>
          {misAsignaciones.map(a => <option key={a.id} value={a.id}>{a.nombre_curso} - {a.nombre_grado} "{a.nombre_seccion}"</option>)}
        </select>
        <select value={selectedBimestre} onChange={e => setSelectedBimestre(e.target.value)} className="p-2 border rounded">
          <option value="1">Bimestre 1</option><option value="2">Bimestre 2</option><option value="3">Bimestre 3</option><option value="4">Bimestre 4</option>
        </select>
      </div>
      {selectedAsignacionId && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Criterios de Evaluación para el Bimestre {selectedBimestre}</h2>
          <form onSubmit={handleCrearRubrica} className="mb-6 flex items-center space-x-2">
            <input name="nombre" type="text" placeholder="Nombre (Ej: Examen Final)" className="p-2 border rounded flex-grow" required />
            <input name="peso" type="number" step="0.01" min="0.01" max="1" placeholder="Peso (Ej: 0.4)" className="p-2 border rounded w-32" required />
            <button type="submit" className="bg-green-500 hover:bg-green-600 text-white p-2 rounded transition-colors">Añadir</button>
          </form>
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800">Rúbricas Creadas:</h3>
            <ul className="mt-2 space-y-2">
              {rubricas.map(r => (
                <li key={r.id} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-md">
                  <span>{r.nombre} ({(r.peso * 100).toFixed(0)}%)</span>
                  <div className="space-x-2">
                    <button onClick={() => openEditModal(r)} className="text-blue-600 hover:text-blue-800 font-medium">Editar</button>
                    <button onClick={() => handleDeleteRubrica(r.id)} className="text-red-600 hover:text-red-800 font-medium">Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className={`mt-4 font-bold text-lg text-right ${pesoTotal > 1.0 ? 'text-red-500' : 'text-gray-700'}`}>
              Peso Total: {(pesoTotal * 100).toFixed(0)}% / 100%
            </div>
          </div>
          <button onClick={irACalificar} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded transition-colors w-full md:w-auto">
            Proceder a Calificar &rarr;
          </button>
        </div>
      )}
      <Modal isOpen={isModalOpen} onClose={closeEditModal} title="Editar Rúbrica">
        {currentRubrica && (
          <EditRubricaForm
            rubrica={currentRubrica}
            onSave={handleUpdateRubrica}
            onCancel={closeEditModal}
          />
        )}
      </Modal>
    </div>
  );
};

export default GestionarRubricasPage;