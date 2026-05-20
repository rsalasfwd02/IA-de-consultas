import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Building, Calendar, AlertCircle } from 'lucide-react';

const Register = () => {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState('colaborador');
  const [departamento, setDepartamento] = useState('');
  const [fechaIngreso, setFechaIngreso] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !apellido || !correo || !contrasena || !departamento || !fechaIngreso) {
      setError('Por favor completa todos los campos.');
      return;
    }
    setError('');
    setSubmitting(true);

    const res = await register({
      nombre,
      apellido,
      correo,
      contrasena,
      rol,
      departamento,
      fecha_ingreso: fechaIngreso
    });
    setSubmitting(false);

    if (res.ok) {
      const destino = rol === 'colaborador' ? '/chat' : '/admin/dashboard';
      navigate(destino);
    } else {
      setError(res.error || 'Error al registrar.');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '2rem 1.5rem',
      backgroundColor: '#000000'
    }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '520px' }}>
        {/* Brand/Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem', gap: '0.5rem' }}>
          <img
            src="/logo.jpg"
            alt="Consulta Garnier Logo"
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '14px',
              objectFit: 'cover',
              boxShadow: '0 4px 20px rgba(118, 185, 0, 0.4)',
              border: '2px solid rgba(118, 185, 0, 0.3)'
            }}
          />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>Registro de Colaborador</h2>
          <p style={{ fontSize: '0.85rem', color: '#8b96ad', textAlign: 'center' }}>
            Únete a la plataforma de bienestar y consultas de Recursos Humanos
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.9rem',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 23, 68, 0.1)',
            border: '1px solid #76b900',
            color: '#ff1744',
            fontSize: '0.85rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Nombre & Apellido Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="nombre">Nombre</label>
              <div style={{ position: 'relative' }}>
                <User size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="nombre"
                  type="text"
                  placeholder="Juan"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="apellido">Apellido</label>
              <div style={{ position: 'relative' }}>
                <User size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="apellido"
                  type="text"
                  placeholder="Pérez"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="correo">Correo Electrónico</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="correo"
                type="email"
                placeholder="juan@company.com"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="contrasena">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="contrasena"
                type="password"
                placeholder="Mínimo 6 caracteres"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Departamento & Rol Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="departamento">Departamento</label>
              <div style={{ position: 'relative' }}>
                <Building size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <select
                  id="departamento"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem', background: '#0a0a0a' }}
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="Desarrollo">Desarrollo</option>
                  <option value="Recursos Humanos">Recursos Humanos</option>
                  <option value="Ventas">Ventas</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sistemas">Sistemas</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="rol">Rol</label>
              <select
                id="rol"
                className="form-input"
                style={{ background: '#0a0a0a' }}
                value={rol}
                onChange={(e) => setRol(e.target.value)}
                required
              >
                <option value="colaborador">Colaborador</option>
                <option value="rrhh">Recursos Humanos (RRHH)</option>
                <option value="administrador">Administrador</option>
              </select>
            </div>
          </div>

          {/* Fecha de ingreso */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="fechaIngreso">Fecha de Ingreso</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={16} color="#8b96ad" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="fechaIngreso"
                type="date"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={fechaIngreso}
                onChange={(e) => setFechaIngreso(e.target.value)}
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
            {submitting ? 'Creando cuenta...' : 'Completar Registro'}
          </button>
        </form>

        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: '#8b96ad' }}>
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" style={{ color: '#76b900', textDecoration: 'none', fontWeight: 600 }}>
              Inicia sesión aquí
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
