// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext'; // <-- IMPORTA

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {/* ENVUELVE LA APP CON EL PROVEEDOR */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);