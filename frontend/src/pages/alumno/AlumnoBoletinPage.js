// src/pages/alumno/AlumnoBoletinPage.js
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import alumnoService from '../../services/alumnoService';

const AlumnoBoletinPage = () => {
  const { asignacionId } = useParams();
  const [notas, setNotas] = useState([]);
  const [infoCurso, setInfoCurso] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!asignacionId) return;

    const fetchBoletin = async () => {
      try {
        setLoading(true);
        const data = await alumnoService.getMiBoletinPorCurso(asignacionId);
        if (data) {
          setInfoCurso({
              nombre_curso: data.nombre_curso,
              nombre_docente: data.nombre_docente
          });
          setNotas(data.notas);
        }
      } catch (err) {
        console.error("Error al cargar el boletín:", err);
        setError('No se pudo cargar este boletín. Inténtalo más tarde.');
      } finally {
        setLoading(false);
      }
    };
    fetchBoletin();
  }, [asignacionId]);

  const notasAgrupadas = useMemo(() => {
    return notas.reduce((acc, nota) => {
      acc[nota.bimestre] = { promedio: nota.promedio_ponderado, observacion: nota.observacion };
      return acc;
    }, {});
  }, [notas]);

  const promedioFinal = useMemo(() => {
    const promediosValidos = Object.values(notasAgrupadas).map(b => b.promedio).filter(p => p != null).map(Number);
    if (promediosValidos.length === 0) return 'N/A';
    return (promediosValidos.reduce((a, b) => a + b, 0) / promediosValidos.length).toFixed(2);
  }, [notasAgrupadas]);

  const handleDescargarBoletin = () => {
    const token = localStorage.getItem('userToken');
    if (!token) return alert("Error de autenticación. Por favor, inicie sesión de nuevo.");

    const url = `http://localhost:5000/api/reportes/mi-boletin?asignacion_id=${asignacionId}&token=${token}`;
    window.open(url, '_blank');
  };

  if (loading) return <p className="text-center mt-8 text-gray-500 animate-pulse">Cargando boletín...</p>;
  if (error) return <p className="text-center mt-8 text-red-600 bg-red-100 p-4 rounded-md">{error}</p>;

  return (
    <div>
      <div className="flex justify-between items-start mb-4">
        <div>
          <Link to="/alumno/notas" className="text-blue-500 hover:underline mb-2 inline-block">
            &larr; Volver a Mis Cursos
          </Link>
          {infoCurso && (
            <>
              <h1 className="text-3xl font-bold text-gray-800">{infoCurso.nombre_curso}</h1>
              <p className="text-lg text-gray-600">Docente: {infoCurso.nombre_docente}</p>
            </>
          )}
        </div>
        <button
          onClick={handleDescargarBoletin}
          className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          Descargar Boletín
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Resumen de Calificaciones</h2>
        {notas.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Aún no hay calificaciones registradas para este curso.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th className="text-center py-3 px-4">Bimestre 1</th>
                  <th className="text-center py-3 px-4">Bimestre 2</th>
                  <th className="text-center py-3 px-4">Bimestre 3</th>
                  <th className="text-center py-3 px-4">Bimestre 4</th>
                  <th className="text-center py-3 px-4 bg-blue-800">Promedio Anual</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-center">
                <tr className="border-b">
                  {[1, 2, 3, 4].map(bim => {
                    const dataBimestre = notasAgrupadas[bim];
                    return (
                      <td key={bim} className="py-4 px-4">
                        {dataBimestre && dataBimestre.promedio != null ? (
                          <span className="cursor-help font-bold text-lg" title={dataBimestre.observacion || 'Sin observación'}>
                            {parseFloat(dataBimestre.promedio).toFixed(2)}
                          </span>
                        ) : (<span className="text-gray-400">-</span>)}
                      </td>
                    );
                  })}
                  <td className={`py-4 px-4 font-bold text-xl ${promedioFinal < 10.5 ? 'text-red-600' : 'text-green-600'}`}>
                    {promedioFinal}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Observaciones por Bimestre</h2>
        <div className="space-y-4">
          {Object.entries(notasAgrupadas).filter(([bim, data]) => data.observacion).length > 0 ? (
            Object.entries(notasAgrupadas).map(([bim, data]) => (
              data.observacion ? (
                <div key={bim} className="p-4 bg-yellow-50 border-l-4 border-yellow-400">
                  <p className="font-bold text-yellow-800">Bimestre {bim}:</p>
                  <p className="text-gray-700 italic">"{data.observacion}"</p>
                </div>
              ) : null
            ))
          ) : (
            <p className="text-gray-500">No hay observaciones registradas para este curso.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlumnoBoletinPage;