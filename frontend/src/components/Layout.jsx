import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Smile, FileText, LogOut, LayoutGrid, AlertCircle, BarChart3, User as UserIcon } from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#000000' }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        backgroundColor: '#0a0a0a',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 1rem'
      }}>
        {/* Brand / Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
          <img
            src="/logo.jpg"
            alt="Consulta Garnier Logo"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              objectFit: 'cover',
              boxShadow: '0 4px 12px rgba(118, 185, 0, 0.3)',
              border: '1px solid rgba(118, 185, 0, 0.2)'
            }}
          />
          <div>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', lineHeight: 1, letterSpacing: '0.5px' }}>Consulta Garnier</h1>
            <span style={{ fontSize: '0.72rem', color: '#8b96ad', fontWeight: 500 }}>Asistente Inteligente</span>
          </div>
        </div>

        {/* Menú de Navegación */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {user && user.rol === 'colaborador' ? (
            <>
              <Link to="/chat" style={menuLinkStyle(isActive('/chat'))}>
                <MessageSquare size={18} />
                Chat con IA
              </Link>
              <Link to="/checkin" style={menuLinkStyle(isActive('/checkin'))}>
                <Smile size={18} />
                Bienestar Diario
              </Link>
              <Link to="/encuesta" style={menuLinkStyle(isActive('/encuesta'))}>
                <FileText size={18} />
                Encuesta Clima
              </Link>
            </>
          ) : (
            <>
              <Link to="/admin/dashboard" style={menuLinkStyle(isActive('/admin/dashboard'))}>
                <LayoutGrid size={18} />
                Dashboard General
              </Link>
              <Link to="/admin/alertas" style={menuLinkStyle(isActive('/admin/alertas'))}>
                <AlertCircle size={18} />
                Alertas de Riesgo
              </Link>
              <Link to="/admin/departamentos" style={menuLinkStyle(isActive('/admin/departamentos'))}>
                <BarChart3 size={18} />
                Clima por Depto
              </Link>
            </>
          )}
        </nav>

        {/* Footer del Sidebar: Perfil de Usuario y Logout */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#76b900'
            }}>
              <UserIcon size={18} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                {user ? `${user.nombre} ${user.apellido}` : 'Usuario'}
              </span>
              <span style={{ fontSize: '0.7rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>
                {user ? (user.rol === 'rrhh' ? 'Recursos Humanos' : user.rol) : ''}
              </span>
            </div>
          </div>

          <button onClick={handleLogout} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            width: '100%',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            border: '1px solid rgba(255, 23, 68, 0.15)',
            background: 'rgba(255, 23, 68, 0.03)',
            color: '#ff1744',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            outline: 'none'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 23, 68, 0.08)';
            e.currentTarget.style.borderColor = 'rgba(255, 23, 68, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 23, 68, 0.03)';
            e.currentTarget.style.borderColor = 'rgba(255, 23, 68, 0.15)';
          }}
          >
            <LogOut size={16} />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Área del Contenido Principal */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>
        {/* Cabecera superior */}
        <header style={{
          height: '70px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          backgroundColor: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          padding: '0 2rem'
        }}>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{
                fontSize: '0.82rem',
                color: '#8b96ad',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                padding: '0.4rem 0.9rem',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}>
                Departamento: <strong style={{ color: '#76b900' }}>{user.departamento}</strong>
              </span>
            </div>
          )}
        </header>

        {/* Vista interna de la página */}
        <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
};

const menuLinkStyle = (active) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '0.85rem 1rem',
  borderRadius: '8px',
  color: active ? 'white' : '#8b96ad',
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: active ? 600 : 500,
  backgroundColor: active ? 'rgba(118, 185, 0, 0.12)' : 'transparent',
  border: active ? '1px solid rgba(118, 185, 0, 0.22)' : '1px solid transparent',
  transition: 'all 0.2s ease',
  boxShadow: active ? '0 4px 15px rgba(118, 185, 0, 0.08)' : 'none'
});

export default Layout;
