import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verificarSesion = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/profile');
        if (res.data.ok) {
          setUser(res.data.usuario);
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('[AuthContext] Error verificando sesión previa:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verificarSesion();
  }, []);

  const login = async (correo, contrasena) => {
    try {
      const res = await api.post('/auth/login', { correo, contrasena });
      if (res.data.ok) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.usuario);
        return { ok: true, usuario: res.data.usuario };
      }
      return { ok: false, error: res.data.error };
    } catch (err) {
      return {
        ok: false,
        error: err.response?.data?.error || 'Error al conectar con el servidor.'
      };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.ok) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.usuario);
        return { ok: true, usuario: res.data.usuario };
      }
      return { ok: false, error: res.data.error };
    } catch (err) {
      return {
        ok: false,
        error: err.response?.data?.error || 'Error al registrar la cuenta.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
