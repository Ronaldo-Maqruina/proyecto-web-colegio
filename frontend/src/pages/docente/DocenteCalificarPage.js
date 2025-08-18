// src/pages/docente/DocenteCalificarPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import rubricaService from '../../services/rubricaService';
import calificacionService from '../../services/calificacionService';
import alumnoService from '../../services/alumnoService';
import promedioService from '../../services/promedioService';
import Modal from '../../components/Modal';

const DocenteCalificarPage = () => {
  const { asignacionId, bimestre } = useParams();

  // Estados de datos
  const [alumnos, setAlumnos] = useState([]);
  const [rubricas, setRubricas] = useState([]);
  const [calificaciones, setCalificaciones] = useState({});
  const [promedios, setPromedios] = useState({});

  // Estados de UI
  const [loading, setLoading] = useState(true);
  const [isObservacionModalOpen, setIsObservacionModalOpen] = useState(false);
  const [currentAlumnoContext, setCurrentAlumnoContext] = useState(null);
  const [observacionInput, setObservacionInput] = useState('');

  const fetchAllData = useCallback(async () => {
    if (!asignacionId || !bimestre) return;
    setLoading(true);
    try {
      const [alumnosData, rubricasData, calificacionesData, promediosData] = await Promise.all([
        alumnoService.getAllAlumnos(asignacionId),
        rubricaService.getRubricasByClase(asignacionId, bimestre),
        calificacionService.getCalificacionesByClase(asignacionId, bimestre),
        promedioService.getPromediosByClase(asignacionId, bimestre)
      ]);
      
      setAlumnos(alumnosData);
      setRubricas(rubricasData);

      const calificacionesMap = calificacionesData.reduce((acc, cal) => {
        if (!acc[cal.alumno_id]) acc[cal.alumno_id] = {};
        acc[cal.alumno_id][cal.rubrica_id] = cal.nota;
        return acc;
      }, {});
      setCalificaciones(calificacionesMap);

      const promediosMap = promediosData.reduce((acc, prom) => {
        acc[prom.alumno_id] = { observacion: prom.observacion || '' };
        return acc;
      }, {});
      setPromedios(promediosMap);

    } catch (error) {
      console.error("Error al cargar datos para calificar", error);
    } finally {
      setLoading(false);
    }
  }, [asignacionId, bimestre]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleNotaChange = (alumnoId, rubricaId, valor) => {
    if (valor === '' || (parseFloat(valor) >= 0 && parseFloat(valor) <= 20)) {
      setCalificaciones(prev => ({ ...prev, [alumnoId]: { ...prev[alumnoId], [rubricaId]: valor } }));
    }
  };

  const handleSaveNota = async (alumnoId, rubricaId) => {
    const notaStr = calificaciones[alumnoId]?.[rubricaId];
    if (notaStr === undefined || notaStr === null || notaStr === '') return;
    const notaNum = parseFloat(notaStr);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 20) return;

    try {
      await calificacionService.upsertCalificacion({ alumno_id: alumnoId, rubrica_id: rubricaId, nota: notaNum });
    } catch (error) { console.error("Error al guardar nota:", error); }
  };
  
  const openObservacionModal = (alumno) => {
    setCurrentAlumnoContext(alumno);
    setObservacionInput(promedios[alumno.alumno_id]?.observacion || '');
    setIsObservacionModalOpen(true);
  };

  const closeObservacionModal = () => setIsObservacionModalOpen(false);

  const handleSaveObservacion = async () => {
    if (!currentAlumnoContext) return;
    let promedioPonderado = 0;
    let sumaDePesos = 0;
    rubricas.forEach(r => {
      const notaStr = calificaciones[currentAlumnoContext.alumno_id]?.[r.id];
      if (notaStr !== undefined && notaStr !== '' && !isNaN(parseFloat(notaStr))) {
        promedioPonderado += parseFloat(notaStr) * parseFloat(r.peso);
        sumaDePesos += parseFloat(r.peso);
      }
    });
    const promedioFinal = sumaDePesos > 0 ? (promedioPonderado / sumaDePesos) : null;

    try {
      await promedioService.upsertPromedioObservacion({
        alumno_id: currentAlumnoContext.alumno_id,
        asignacion_id: asignacionId,
        bimestre: bimestre,
        observacion: observacionInput,
        promedio_ponderado: promedioFinal
      });
      fetchAllData();
      closeObservacionModal();
    } catch (error) { console.error("Error al guardar observación:", error); }
  };
  
  const handleDescargarPDF = () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      alert("Error: No se encontró token de autenticación.");
      return;
    }
    const url = `http://localhost:5000/api/reportes/calificaciones?asignacion_id=${asignacionId}&bimestre=${bimestre}&token=${token}`;
    window.open(url, '_blank');
  };

  if (loading) return <p>Cargando hoja de calificación...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <Link to="/docente/configurar-calificacion" className="text-blue-500 hover:underline mb-2 inline-block">
            &larr; Volver a Configuración de Clase
          </Link>
          <h1 className="text-3xl font-bold">Hoja de Calificación - Bimestre {bimestre}</h1>
        </div>
        <button 
            onClick={handleDescargarPDF}
            className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-2 px-4 rounded transition-colors"
        >
            Descargar PDF
        </button>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md overflow-x-auto">
        {rubricas.length > 0 && alumnos.length > 0 ? (
          <table className="min-w-full whitespace-nowrap">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="text-left py-3 px-3">Alumno</th>
                {rubricas.map(r => <th key={r.id} className="text-center py-3 px-3">{r.nombre} ({r.peso * 100}%)</th>)}
                <th className="text-center py-3 px-3 bg-blue-800">Promedio</th>
                <th className="text-center py-3 px-3 bg-blue-800">Observación</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {alumnos.map(alumno => {
                let promedioPonderado = 0;
                let sumaDePesos = 0;
                rubricas.forEach(r => {
                  const notaStr = calificaciones[alumno.alumno_id]?.[r.id];
                  if (notaStr !== undefined && notaStr !== '' && !isNaN(parseFloat(notaStr))) {
                    const notaNum = parseFloat(notaStr);
                    const pesoNum = parseFloat(r.peso);
                    promedioPonderado += notaNum * pesoNum;
                    sumaDePesos += pesoNum;
                  }
                });
                const promedioFinal = sumaDePesos > 0 ? (promedioPonderado / sumaDePesos).toFixed(2) : '-';

                return (
                  <tr key={alumno.alumno_id} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-3 font-medium">{alumno.nombre} {alumno.apellido}</td>
                    {rubricas.map(r => (
                      <td key={r.id} className="py-2 px-3 text-center">
                        <input 
                          type="number" step="0.5" min="0" max="20"
                          className="w-24 p-1 border rounded text-center"
                          value={calificaciones[alumno.alumno_id]?.[r.id] || ''}
                          onChange={e => handleNotaChange(alumno.alumno_id, r.id, e.target.value)}
                          onBlur={() => handleSaveNota(alumno.alumno_id, r.id)}
                        />
                      </td>
                    ))}
                    <td className={`text-center font-bold text-lg ${parseFloat(promedioFinal) < 10.5 ? 'text-red-600' : 'text-green-600'}`}>
                      {promedioFinal}
                    </td>
                    <td className="text-center">
                      <button onClick={() => openObservacionModal(alumno)} title={promedios[alumno.alumno_id]?.observacion || "Añadir observación"} className="text-xl">
                        💬
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p>No hay rúbricas o alumnos para esta clase. Por favor, configure las rúbricas y matricule alumnos primero.</p>
        )}
      </div>

      <Modal isOpen={isObservacionModalOpen} onClose={closeObservacionModal} title={`Observación para ${currentAlumnoContext?.nombre}`}>
        <textarea
          rows="4"
          className="w-full p-2 border rounded mb-4"
          value={observacionInput}
          onChange={e => setObservacionInput(e.target.value)}
        />
        <div className="flex justify-end">
          <button type="button" onClick={closeObservacionModal} className="bg-gray-500 text-white py-2 px-4 rounded mr-2">Cancelar</button>
          <button onClick={handleSaveObservacion} className="bg-blue-500 text-white py-2 px-4 rounded">Guardar</button>
        </div>
      </Modal>
    </div>
  );
};

export default DocenteCalificarPage;