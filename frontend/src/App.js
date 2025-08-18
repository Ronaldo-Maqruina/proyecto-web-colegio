// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// --- Componentes Principales ---
import PrivateRoute from './components/PrivateRoute';
import MainLayout from './components/MainLayout';

// --- Páginas Públicas ---
import LoginPage from './pages/LoginPage';

// --- Páginas Comunes (Privadas) ---
import DashboardPage from './pages/DashboardPage';

// --- Páginas del Administrador ---
import AdminCursosPage from './pages/admin/AdminCursosPage';
import AdminGradosSeccionesPage from './pages/admin/AdminGradosSeccionesPage';
import AdminDocentesPage from './pages/admin/AdminDocentesPage';
import AdminAlumnosPage from './pages/admin/AdminAlumnosPage'; 
import AdminAsignacionesPage from './pages/admin/AdminAsignacionesPage';

// --- Páginas del Docente ---
import GestionarRubricasPage from './pages/docente/GestionarRubricasPage'; // <--- Paso 1 del flujo
import DocenteCalificarPage from './pages/docente/DocenteCalificarPage';    // <--- Paso 2 del flujo

// --- Páginas del Alumno ---
import AlumnoNotasPage from './pages/alumno/AlumnoNotasPage';
import AlumnoBoletinPage from './pages/alumno/AlumnoBoletinPage';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* --- RUTAS PÚBLICAS --- */}
          {/* Definen lo que ve un usuario no autenticado */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate replace to="/login" />} />

          {/* --- RUTAS PRIVADAS --- */}
          {/* Todo lo que está aquí dentro requiere inicio de sesión */}
          {/* y se mostrará dentro de nuestro MainLayout (con la sidebar) */}
          <Route element={<PrivateRoute />}>
            <Route element={<MainLayout />}>
              {/* Ruta Común */}
              <Route path="/dashboard" element={<DashboardPage />} />
              
              {/* Rutas del Administrador (rol 1) */}
              <Route path="/admin/cursos" element={<AdminCursosPage />} />
              <Route path="/admin/grados-secciones" element={<AdminGradosSeccionesPage />} />
              <Route path="/admin/docentes" element={<AdminDocentesPage />} />
              <Route path="/admin/alumnos" element={<AdminAlumnosPage />} />
              <Route path="/admin/asignaciones" element={<AdminAsignacionesPage />} />

              {/* Rutas del Docente (rol 2) */}
              <Route path="/docente/configurar-calificacion" element={<GestionarRubricasPage />} />
              <Route path="/docente/calificar/:asignacionId/bimestre/:bimestre" element={<DocenteCalificarPage />} />
              
              {/* Rutas del Alumno (rol 3) */}
              <Route path="/alumno/notas" element={<AlumnoNotasPage />} />
              <Route path="/alumno/notas/:asignacionId" element={<AlumnoBoletinPage />} />
              {/* Aquí podrías añadir /alumno/horario, etc. */}
            </Route>
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;