import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertCircle, Check, CheckCircle2, Filter } from 'lucide-react';

const AdminAlerts = () => {
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('pendientes'); // pendientes, atendidas, todas
  const [filtroRiesgo, setFiltroRiesgo] = useState('todos'); // todos, critico, alto, medio, bajo

  useEffect(() => {
    fetchAlertas();
  }, []);

  const fetchAlertas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/alertas');
      if (res.data.ok) {
        setAlertas(res.data.alertas);
      }
    } catch (err) {
      console.error('[AdminAlerts] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResolver = async (id) => {
    try {
      const res = await api.put(`/admin/alertas/${id}/atender`);
      if (res.data.ok) {
        // Actualizar localmente
        setAlertas((prev) =>
          prev.map((al) => (al.id === id ? { ...al, atendido: true } : al))
        );
      }
    } catch (err) {
      console.error('[AdminAlerts] Error al resolver:', err);
    }
  };

  // Filtrar en frontend
  const alertasFiltradas = alertas.filter((al) => {
    // 1. Filtro de estado
    if (filtroEstado === 'pendientes' && al.atendido) return false;
    if (filtroEstado === 'atendidas' && !al.atendido) return false;

    // 2. Filtro de nivel
    if (filtroRiesgo !== 'todos' && al.nivel_riesgo.toLowerCase() !== filtroRiesgo.toLowerCase()) return false;

    return true;
  });

  const getAlertColor = (nivel) => {
    switch (nivel?.toLowerCase()) {
      case 'critico': return '#ff1744';
      case 'alto': return '#ff9100';
      case 'medio': return '#ffb300';
      default: return '#00e5ff';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Cabecera */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle color="#ff1744" size={26} />
          Alertas de Riesgo Emocional
        </h2>
        <p style={{ color: '#8b96ad', fontSize: '0.9rem' }}>
          Monitorea y atiende casos de colaboradores con altos niveles de estrés o frustración detectados por IA o autoevaluaciones.
        </p>
      </div>

      {/* Controles de Filtros */}
      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Filter size={16} color="#8b96ad" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b96ad', textTransform: 'uppercase' }}>Estado:</span>
          {['pendientes', 'atendidas', 'todas'].map((est) => (
            <button
              key={est}
              onClick={() => setFiltroEstado(est)}
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.82rem',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: filtroEstado === est ? '#76b900' : 'rgba(255,255,255,0.06)',
                backgroundColor: filtroEstado === est ? 'rgba(118, 185, 0, 0.12)' : 'transparent',
                color: filtroEstado === est ? 'white' : '#8b96ad',
                cursor: 'pointer',
                fontWeight: 600,
                textTransform: 'capitalize',
                transition: 'all 0.2s ease'
              }}
            >
              {est}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b96ad', textTransform: 'uppercase' }}>Riesgo:</span>
          {['todos', 'critico', 'alto', 'medio', 'bajo'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFiltroRiesgo(lvl)}
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.82rem',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: filtroRiesgo === lvl ? '#76b900' : 'rgba(255,255,255,0.06)',
                backgroundColor: filtroRiesgo === lvl ? 'rgba(118, 185, 0, 0.12)' : 'transparent',
                color: filtroRiesgo === lvl ? 'white' : '#8b96ad',
                cursor: 'pointer',
                fontWeight: 600,
                textTransform: 'capitalize',
                transition: 'all 0.2s ease'
              }}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Alertas */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#8b96ad' }}>Cargando alertas...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {alertasFiltradas.map((al) => {
              const borderCol = al.atendido ? 'rgba(0, 230, 118, 0.15)' : `${getAlertColor(al.nivel_riesgo)}35`;
              
              return (
                <div
                  key={al.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid',
                    borderColor: borderCol,
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '1.5rem',
                    alignItems: 'center',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>
                        {al.usuario.nombre} {al.usuario.apellido}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#8b96ad', backgroundColor: 'rgba(255,255,255,0.03)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                        {al.usuario.departamento}
                      </span>
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        color: getAlertColor(al.nivel_riesgo),
                        backgroundColor: `${getAlertColor(al.nivel_riesgo)}12`,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        border: `1px solid ${getAlertColor(al.nivel_riesgo)}25`,
                        textTransform: 'uppercase'
                      }}>
                        Riesgo {al.nivel_riesgo}
                      </span>
                      {al.atendido && (
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          color: '#00e676',
                          backgroundColor: 'rgba(0, 230, 118, 0.08)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          border: '1px solid rgba(0, 230, 118, 0.2)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.2rem'
                        }}>
                          <CheckCircle2 size={12} /> ATENDIDA
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '0.92rem', color: '#8b96ad', lineHeight: 1.5 }}>
                      {al.descripcion}
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: '#8b96ad' }}>
                      <span>Fecha detección: {new Date(al.fecha).toLocaleString()}</span>
                      <span>•</span>
                      <span>Contacto: <a href={`mailto:${al.usuario.correo}`} style={{ color: '#76b900', textDecoration: 'none' }}>{al.usuario.correo}</a></span>
                    </div>
                  </div>

                  <div>
                    {!al.atendido ? (
                      <button
                        onClick={() => handleResolver(al.id)}
                        className="btn btn-primary"
                        style={{
                          padding: '0.5rem 1rem',
                          fontSize: '0.85rem',
                          borderRadius: '8px',
                          background: 'rgba(0, 230, 118, 0.08)',
                          color: '#00e676',
                          border: '1px solid rgba(0, 230, 118, 0.25)',
                          boxShadow: 'none'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(0, 230, 118, 0.18)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(0, 230, 118, 0.08)';
                        }}
                      >
                        <Check size={16} /> Marcar Atendida
                      </button>
                    ) : (
                      <span style={{ color: '#8b96ad', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        Atendida por RRHH
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {alertasFiltradas.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#8b96ad' }}>
                No se encontraron alertas para los filtros seleccionados.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAlerts;
