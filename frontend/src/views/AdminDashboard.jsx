import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, AlertOctagon, Heart, MessageSquare, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [metricas, setMetricas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMetricas();
  }, []);

  const fetchMetricas = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.ok) {
        setMetricas(res.data.metricas);
      } else {
        setError(res.data.error || 'Error al recuperar métricas');
      }
    } catch (err) {
      console.error('[AdminDashboard] Error:', err);
      setError('Error al comunicar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleResolverAlerta = async (alertaId) => {
    try {
      const res = await api.put(`/admin/alertas/${alertaId}/atender`);
      if (res.data.ok) {
        // Recargar métricas locales
        fetchMetricas();
      }
    } catch (err) {
      console.error('[AdminDashboard] Error al resolver alerta:', err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <span style={{ color: '#8b96ad', fontSize: '1rem' }}>Cargando métricas organizacionales...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card" style={{ border: '1px solid rgba(255, 23, 68, 0.2)', color: '#ff1744', padding: '2rem', textAlign: 'center' }}>
        <h3>Error al Cargar Dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  const { usuarios, alertas, climaGeneral, emocionesFrecuentes } = metricas;
  const alertasRecientes = alertas?.recientes || [];

  // Formatear promedios clima
  const satisVal = parseFloat(climaGeneral?.satisfaccion || 0);
  const cargaVal = parseFloat(climaGeneral?.carga_laboral || 0);
  const liderVal = parseFloat(climaGeneral?.liderazgo || 0);
  const comunVal = parseFloat(climaGeneral?.comunicacion || 0);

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
      {/* Título de Vista */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem' }}>
          Monitoreo de Clima y Bienestar Organizacional
        </h2>
        <p style={{ color: '#8b96ad', fontSize: '0.9rem' }}>
          Visualiza en tiempo real el estado socioemocional, alertas críticas y respuestas pulse de los colaboradores.
        </p>
      </div>

      {/* Grid de KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {/* KPI Usuarios */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: 'rgba(118, 185, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#76b900'
          }}>
            <Users size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600 }}>Colaboradores</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginTop: '0.1rem' }}>
              {usuarios.activos} <span style={{ fontSize: '0.9rem', color: '#8b96ad', fontWeight: 500 }}>/ {usuarios.total} total</span>
            </h3>
          </div>
        </div>

        {/* KPI Alertas */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem', border: alertas.pendientes > 0 ? '1px solid rgba(255, 23, 68, 0.25)' : '1px solid var(--border)' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: alertas.pendientes > 0 ? 'rgba(255, 23, 68, 0.15)' : 'rgba(118, 185, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: alertas.pendientes > 0 ? '#ff1744' : '#76b900'
          }}>
            <AlertOctagon size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600 }}>Alertas de Riesgo</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginTop: '0.1rem' }}>
              {alertas.pendientes} <span style={{ fontSize: '0.85rem', color: '#8b96ad', fontWeight: 500 }}>pendientes</span>
            </h3>
          </div>
        </div>

        {/* KPI Clima Promedio */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: 'rgba(0, 230, 118, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#00e676'
          }}>
            <Heart size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600 }}>Clima General</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginTop: '0.1rem' }}>
              {satisVal.toFixed(2)} <span style={{ fontSize: '0.9rem', color: '#8b96ad', fontWeight: 500 }}>/ 5.0</span>
            </h3>
          </div>
        </div>

        {/* KPI Interacciones Chat */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: 'rgba(118, 185, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#76b900'
          }}>
            <MessageSquare size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600 }}>Alertas Históricas</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginTop: '0.1rem' }}>
              {alertas.totales} <span style={{ fontSize: '0.85rem', color: '#8b96ad', fontWeight: 500 }}>totales</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Fila central: Sub-indicadores Clima & Emociones */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
        {/* Desglose de Clima General */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Sub-escalas de Clima Pulse</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Satisfacción */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 600 }}>Satisfacción General</span>
                <span style={{ fontWeight: 700, color: '#76b900' }}>{satisVal.toFixed(2)} / 5.0</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${satisVal * 20}%`, height: '100%', background: 'linear-gradient(90deg, #76b900, #5d9000)', borderRadius: '4px' }}></div>
              </div>
            </div>

            {/* Carga Laboral */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 600 }}>Carga de Trabajo</span>
                <span style={{ fontWeight: 700, color: cargaVal >= 3.8 ? '#ff1744' : '#ffb300' }}>
                  {cargaVal.toFixed(2)} / 5.0
                </span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${cargaVal * 20}%`, height: '100%', background: cargaVal >= 3.8 ? '#ff1744' : '#ffb300', borderRadius: '4px' }}></div>
              </div>
            </div>

            {/* Liderazgo */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 600 }}>Apoyo de Liderazgo</span>
                 <span style={{ fontWeight: 700, color: '#76b900' }}>{liderVal.toFixed(2)} / 5.0</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${liderVal * 20}%`, height: '100%', background: '#76b900', borderRadius: '4px' }}></div>
              </div>
            </div>

            {/* Comunicación */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 600 }}>Fluidez de Comunicación</span>
                 <span style={{ fontWeight: 700, color: '#76b900' }}>{comunVal.toFixed(2)} / 5.0</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${comunVal * 20}%`, height: '100%', background: 'linear-gradient(90deg, #76b900, #5d9000)', borderRadius: '4px' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Emociones más comunes */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Estado de Ánimo Predominante</h3>
          <p style={{ color: '#8b96ad', fontSize: '0.85rem' }}>Reportes agregados de check-ins diarios realizados esta semana.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
            {(emocionesFrecuentes?.checkins || []).map((emo, i) => {
              const maxVal = emocionesFrecuentes?.checkins?.[0]?.cantidad || 1;
              const pct = (emo.cantidad / maxVal) * 100;
              const isPositive = ['alegría', 'calma', 'entusiasmo', 'gratitud', 'orgullo', 'confianza'].includes(emo.emocion_principal.toLowerCase());

              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ textTransform: 'capitalize', fontWeight: 600, color: isPositive ? '#76b900' : '#ff1744' }}>
                      {emo.emocion_principal}
                    </span>
                    <span style={{ color: '#8b96ad' }}>{emo.cantidad} colaboradores</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '3px' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: isPositive ? 'rgba(118, 185, 0, 0.4)' : 'rgba(255, 23, 68, 0.4)', borderRadius: '3px' }}></div>
                  </div>
                </div>
              );
            })}

            {(!emocionesFrecuentes?.checkins || emocionesFrecuentes.checkins.length === 0) && (
              <div style={{ textAlign: 'center', color: '#8b96ad', fontSize: '0.85rem', marginTop: '2rem' }}>
                Sin registros socioemocionales esta semana.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alertas de Riesgo Crítico Recientes */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Alertas de Riesgo Pendientes (Recientes)</h3>
          <Link to="/admin/alertas" style={{ color: '#76b900', fontSize: '0.88rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#8b96ad', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Colaborador</th>
                <th style={{ padding: '0.75rem 1rem' }}>Departamento</th>
                <th style={{ padding: '0.75rem 1rem' }}>Nivel de Riesgo</th>
                <th style={{ padding: '0.75rem 1rem' }}>Descripción / Comentario</th>
                <th style={{ padding: '0.75rem 1rem' }}>Fecha</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {alertasRecientes.map((alerta) => (
                <tr key={alerta.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.88rem', color: 'white' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>
                    {alerta.usuario.nombre} {alerta.usuario.apellido}
                  </td>
                  <td style={{ padding: '1rem', color: '#8b96ad' }}>{alerta.usuario.departamento}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: getAlertColor(alerta.nivel_riesgo),
                      backgroundColor: `${getAlertColor(alerta.nivel_riesgo)}12`,
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      border: `1px solid ${getAlertColor(alerta.nivel_riesgo)}30`,
                      textTransform: 'uppercase'
                    }}>
                      {alerta.nivel_riesgo}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#8b96ad', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {alerta.descripcion}
                  </td>
                  <td style={{ padding: '1rem', color: '#8b96ad', fontSize: '0.8rem' }}>
                    {new Date(alerta.fecha).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <button
                      onClick={() => handleResolverAlerta(alerta.id)}
                      style={{
                        padding: '0.4rem 0.75rem',
                        fontSize: '0.78rem',
                        borderRadius: '6px',
                        border: '1px solid rgba(0, 230, 118, 0.25)',
                        background: 'rgba(0, 230, 118, 0.05)',
                        color: '#00e676',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontWeight: 600,
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 230, 118, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 230, 118, 0.05)';
                      }}
                    >
                      <Check size={14} /> Atendida
                    </button>
                  </td>
                </tr>
              ))}
              {alertasRecientes.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#8b96ad' }}>
                    🎉 No hay alertas de riesgo pendientes. ¡Excelente clima de trabajo!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
