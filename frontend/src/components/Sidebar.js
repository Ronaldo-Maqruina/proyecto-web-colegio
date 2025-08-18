// src/components/Sidebar.js
import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  // Define los enlaces para cada rol
  const adminLinks = [
    { to: '/dashboard', text: 'Dashboard' },
    { to: '/admin/cursos', text: 'Gestionar Cursos' },
    { to: '/admin/grados-secciones', text: 'Grados y Secciones' },
    { to: '/admin/docentes', text: 'Gestionar Docentes' },
    { to: '/admin/alumnos', text: 'Gestionar Alumnos' },
    { to: '/admin/asignaciones', text: 'Asignaciones' },
  ];

  const docenteLinks = [
    { to: '/dashboard', text: 'Dashboard' },
    // Ruta actualizada
    { to: '/docente/configurar-calificacion', text: 'Calificar Alumnos' },
  ];
  
  const alumnoLinks = [
    { to: '/dashboard', text: 'Dashboard' },
    { to: '/alumno/notas', text: 'Mis Notas' },
    { to: '/alumno/horario', text: 'Mi Horario' },
  ];

  let links = [];
  if (user?.rol === 1) links = adminLinks;
  if (user?.rol === 2) links = docenteLinks;
  if (user?.rol === 3) links = alumnoLinks;

  const linkStyles = "block py-2.5 px-4 rounded transition duration-200 hover:bg-blue-700 hover:text-white";
  const activeLinkStyles = "bg-blue-700 text-white";

  return (
    <div className="bg-blue-800 text-blue-100 w-64 space-y-2 py-4 px-2 absolute inset-y-0 left-0 transform -translate-x-full md:relative md:translate-x-0 transition duration-200 ease-in-out">
      <a href="/dashboard" className="text-white text-2xl font-semibold uppercase block px-4 py-2">
        Colegio App
      </a>

      <nav>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `${linkStyles} ${isActive ? activeLinkStyles : ''}`}
          >
            {link.text}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;