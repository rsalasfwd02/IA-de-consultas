import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle } from 'lucide-react';

const Login = () => {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!correo || !contrasena) {
      setError('Por favor ingrese su correo y contraseña.');
      return;
    }
    setError('');
    setSubmitting(true);

    const res = await login(correo, contrasena);
    setSubmitting(false);

    if (res.ok) {
      // Redirigir según el rol del usuario autenticado
      // Si el login actualizó el contexto, usamos el usuario retornado
      const usuario = res.usuario;
      if (usuario) {
        const destino = usuario.rol === 'colaborador' ? '/chat' : '/admin/dashboard';
        navigate(destino);
      } else {
        // Fallback por si la respuesta no tiene usuario explícito
        navigate('/chat');
      }
    } else {
      setError(res.error || 'Credenciales inválidas.');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '1.5rem',
      backgroundColor: '#000000'
    }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '440px' }}>
        {/* Brand Logo & Title */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem', gap: '0.75rem' }}>
          <img
            src="/logo.jpg"
            alt="Consulta Garnier Logo"
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              objectFit: 'cover',
              boxShadow: '0 6px 24px rgba(118, 185, 0, 0.4)',
              border: '2px solid rgba(118, 185, 0, 0.3)'
            }}
          />
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>Consulta Garnier</h2>
          <p style={{ fontSize: '0.9rem', color: '#8b96ad', textAlign: 'center' }}>
            Ingresa para conectar con el asistente de bienestar y consultas
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 23, 68, 0.1)',
            border: '1px solid rgba(255, 23, 68, 0.2)',
            color: '#ff1744',
            fontSize: '0.88rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="correo">Correo Electrónico</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#8b96ad" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="correo"
                type="email"
                placeholder="ejemplo@company.com"
                className="form-input"
                style={{ paddingLeft: '2.8rem' }}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="contrasena">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#8b96ad" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="contrasena"
                type="password"
                placeholder="••••••••"
                className="form-input"
                style={{ paddingLeft: '2.8rem' }}
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.9rem', borderRadius: '8px', fontSize: '1rem', marginBottom: '1.5rem' }}
            disabled={submitting}
          >
            {submitting ? 'Iniciando Sesión...' : 'Entrar a Consulta Garnier'}
          </button>
        </form>

        {/* Register Redirect */}
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: '#8b96ad' }}>
            ¿Eres un nuevo colaborador?{' '}
            <Link to="/register" style={{ color: '#76b900', textDecoration: 'none', fontWeight: 600 }}>
              Regístrate aquí
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
