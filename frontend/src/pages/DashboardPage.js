// src/pages/DashboardPage.js
import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const DashboardPage = () => {
  const { user, logout } = useContext(AuthContext);

  // Mapeo de IDs de rol a nombres legibles
  const roles = {
    1: 'Administrador',
    2: 'Docente',
    3: 'Alumno/Padre',
  };

  // Si el usuario aún no se ha cargado, muestra un mensaje de carga
  if (!user) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Bienvenido al Panel
          </h1>
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Cerrar Sesión
          </button>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-700 p-4" role="alert">
          <p className="font-bold">Información de Usuario</p>
          <p>ID de Usuario: {user.id}</p>
          <p>Rol: {roles[user.rol] || 'Desconocido'}</p>
        </div>

        {/* Aquí es donde mostraremos contenido diferente basado en el rol del usuario */}
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Acciones Rápidas</h2>
          {/* Lógica condicional basada en el rol */}
          {user.rol === 1 && (
            <div className="p-4 bg-green-100 rounded-md">
              <p>Como <strong>Administrador</strong>, puedes gestionar usuarios, cursos y asignaciones.</p>
            </div>
          )}
          {user.rol === 2 && (
            <div className="p-4 bg-yellow-100 rounded-md">
              <p>Como <strong>Docente</strong>, puedes ingresar y modificar las notas de tus alumnos.</p>
            </div>
          )}
          {user.rol === 3 && (
            <div className="p-4 bg-indigo-100 rounded-md">
              <p>Como <strong>Alumno/Padre</strong>, puedes visualizar tus calificaciones y el calendario escolar.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;