// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode'; // Necesitaremos una librería para decodificar el token

// 1. Creamos el contexto
const AuthContext = createContext();

// 2. Creamos el "Proveedor" del contexto. Este componente envolverá nuestra aplicación.
export const AuthProvider = ({ children }) => {
  // Estado para guardar la información del usuario
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('userToken') || null);

  // useEffect se ejecuta cuando el componente se carga por primera vez
  useEffect(() => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        
        // Verificamos si el token ha expirado
        if (decodedToken.exp * 1000 < Date.now()) {
          // Si ha expirado, lo borramos
          localStorage.removeItem('userToken');
          setUser(null);
          setToken(null);
        } else {
          // Si es válido, establecemos el usuario en nuestro estado
          setUser(decodedToken.user); 
        }
      } catch (error) {
        // Si el token es inválido por cualquier razón, lo borramos
        console.error("Token inválido", error);
        localStorage.removeItem('userToken');
        setUser(null);
        setToken(null);
      }
    }
  }, [token]); // Este efecto se re-ejecuta si el token cambia

  // Función de Login que actualizará el estado
  const login = (newToken) => {
    localStorage.setItem('userToken', newToken);
    setToken(newToken);
  };

  // Función de Logout
  const logout = () => {
    localStorage.removeItem('userToken');
    setUser(null);
    setToken(null);
    // Redirigimos al login
    window.location.href = '/login';
  };
  
  // El valor que proporcionaremos a los componentes hijos
  const value = {
    user,
    token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;