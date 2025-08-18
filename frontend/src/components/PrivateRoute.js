// src/components/PrivateRoute.js
import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const PrivateRoute = () => {
  const { user } = useContext(AuthContext);

  // Si no hay usuario, redirigimos a /login.
  // 'replace' evita que el usuario pueda volver atrás en el historial del navegador.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si hay un usuario, renderizamos el componente hijo que la ruta quiere mostrar.
  // Outlet es el marcador de posición para ese componente hijo.
  return <Outlet />;
};

export default PrivateRoute;