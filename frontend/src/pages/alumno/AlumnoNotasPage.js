// src/pages/alumno/AlumnoNotasPage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import alumnoService from '../../services/alumnoService';

const AlumnoNotasPage = () => {
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCursos = async () => {
      try {
        const data = await alumnoService.getMisCursos();
        setCursos(data);
      } catch (err) {
        console.error("Error al cargar mis cursos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCursos();
  }, []);

  if (loading) return <p className="text-center mt-8">Cargando tus cursos...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Mis Cursos</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cursos.length > 0 ? (
          cursos.map(curso => (
            <Link 
              key={curso.asignacion_id} 
              to={`/alumno/notas/${curso.asignacion_id}`}
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:border-blue-500 border-2 border-transparent transition-all duration-300 transform hover:-translate-y-1 block"
            >
              <h2 className="text-xl font-bold text-blue-800 truncate">{curso.nombre_curso}</h2>
              <p className="text-gray-600 mt-2">Docente: {curso.nombre_docente}</p>
            </Link>
          ))
        ) : (
          <p className="text-gray-500 col-span-full text-center mt-8">No estás matriculado en ningún curso aún.</p>
        )}
      </div>
    </div>
  );
};

export default AlumnoNotasPage;