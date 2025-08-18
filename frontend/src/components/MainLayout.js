// src/components/MainLayout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout = () => {
  return (
    <div className="relative min-h-screen md:flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Contenido Principal */}
      <main className="flex-1 p-4 md:p-8 bg-gray-100">
        <Outlet /> {/* Aquí se renderizará el contenido de la ruta actual */}
      </main>
    </div>
  );
};

export default MainLayout;