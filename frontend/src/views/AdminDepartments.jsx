import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart3, Users, Smile, HelpCircle, Activity } from 'lucide-react';

const AdminDepartments = () => {
  const [reporte, setReporte] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReporte();
  }, []);

  const fetchReporte = async () => {
    try {
      const res = await api.get('/admin/reportes/departamento');
      if (res.data.ok) {
        setReporte(res.data.reporteDepartamentos);
      }
    } catch (err) {
      console.error('[AdminDepartments] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEmojiForEmotion = (emocion) => {
    const clean = emocion?.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    switch (clean) {
      case 'alegria': return '😊';
      case 'entusiasmo': return '🤩';
      case 'calma': return '😌';
      case 'cansancio': return '🥱';
      case 'frustracion': return '😤';
      case 'ansiedad': return '😰';
      case 'estres': return '😩';
      default: return '📝';
    }
  };

  const getScoreColor = (score) => {
    const val = parseFloat(score);
    if (val >= 4.0) return '#76b900'; // Excelente
    if (val >= 3.0) return '#9ad433'; // Bueno / Aceptable
    if (val >= 2.0) return '#ffb300'; // Regular / Advertencia
    return '#ff1744'; // Crítico
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Cabecera */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 color="#76b900" size={26} />
          Reportes por Departamento
        </h2>
        <p style={{ color: '#8b96ad', fontSize: '0.9rem' }}>
          Analiza el clima interno y las emociones dominantes divididas por área de la organización.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#8b96ad' }}>Cargando datos por área...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {reporte.map((dep, index) => {
            const satis = parseFloat(dep.satisfaccion);
            const carga = parseFloat(dep.carga_laboral);
            const lider = parseFloat(dep.liderazgo);
            const comun = parseFloat(dep.comunicacion);

            return (
              <div key={index} className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.75rem' }}>
                {/* Header Departamento */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>{dep.departamento}</h3>
                    <span style={{ fontSize: '0.78rem', color: '#8b96ad', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
                      <Users size={12} /> {dep.totalEncuestas} encuestas registradas
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>Ánimo Principal</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end', marginTop: '0.1rem' }}>
                      {getEmojiForEmotion(dep.emocionMasFrecuente)}
                      <span style={{ textTransform: 'capitalize', fontSize: '0.9rem' }}>{dep.emocionMasFrecuente}</span>
                    </span>
                  </div>
                </div>

                {/* Sub-escalas de Clima */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>
                    Métricas de Clima
                  </span>

                  {/* Satisfacción */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                      <span style={{ color: '#8b96ad' }}>Satisfacción</span>
                      <strong style={{ color: getScoreColor(satis) }}>{satis.toFixed(2)} / 5.0</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${satis * 20}%`, height: '100%', backgroundColor: getScoreColor(satis), borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Carga Laboral */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                      <span style={{ color: '#8b96ad' }}>Carga de Trabajo</span>
                      <strong style={{ color: carga >= 3.8 ? '#ff1744' : '#ffb300' }}>{carga.toFixed(2)} / 5.0</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${carga * 20}%`, height: '100%', backgroundColor: carga >= 3.8 ? '#ff1744' : '#ffb300', borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Liderazgo */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                      <span style={{ color: '#8b96ad' }}>Liderazgo</span>
                      <strong style={{ color: getScoreColor(lider) }}>{lider.toFixed(2)} / 5.0</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${lider * 20}%`, height: '100%', backgroundColor: getScoreColor(lider), borderRadius: '3px' }}></div>
                    </div>
                  </div>

                  {/* Comunicación */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                      <span style={{ color: '#8b96ad' }}>Comunicación</span>
                      <strong style={{ color: getScoreColor(comun) }}>{comun.toFixed(2)} / 5.0</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${comun * 20}%`, height: '100%', backgroundColor: getScoreColor(comun), borderRadius: '3px' }}></div>
                    </div>
                  </div>
                </div>

                {/* Desglose Completo de Emociones del Departamento */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize: '0.8rem', color: '#8b96ad', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Activity size={12} /> Frecuencia de Emociones
                  </span>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {dep.desgloseEmociones.map((emo, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.78rem',
                          color: 'white',
                          backgroundColor: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}
                      >
                        <span>{getEmojiForEmotion(emo.emocion)}</span>
                        <span style={{ textTransform: 'capitalize' }}>{emo.emocion}</span>
                        <strong style={{ color: '#76b900', marginLeft: '0.2rem' }}>{emo.cantidad}</strong>
                      </span>
                    ))}
                    {dep.desgloseEmociones.length === 0 && (
                      <span style={{ fontSize: '0.8rem', color: '#8b96ad' }}>Sin reportes emocionales.</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {reporte.length === 0 && (
            <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: '#8b96ad' }}>
              No se han registrado encuestas de clima ni check-ins para generar estadísticas por departamento.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDepartments;
