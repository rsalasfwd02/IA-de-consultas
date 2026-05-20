import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Smile, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const EMOCIONES = [
  { id: 'alegría', label: 'Alegre', emoji: '😊', desc: 'Con energía y buen ánimo' },
  { id: 'entusiasmo', label: 'Motivado', emoji: '🤩', desc: 'Con ganas de lograr objetivos' },
  { id: 'calma', label: 'En Calma', emoji: '😌', desc: 'Tranquilo y enfocado' },
  { id: 'cansancio', label: 'Cansado', emoji: '🥱', desc: 'Falta de sueño o agotamiento' },
  { id: 'frustración', label: 'Frustrado', emoji: '😤', desc: 'Obstáculos bloqueando el avance' },
  { id: 'ansiedad', label: 'Ansioso', emoji: '😰', desc: 'Preocupado por el futuro' },
  { id: 'estrés', label: 'Estresado', emoji: '😩', desc: 'Sobrecargado de tareas' }
];

const EmployeeCheckin = () => {
  const [emocionSeleccionada, setEmocionSeleccionada] = useState('');
  const [nivelEstres, setNivelEstres] = useState(5);
  const [comentario, setComentario] = useState('');
  const [historial, setHistorial] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [alertaGatillada, setAlertaGatillada] = useState(false);

  useEffect(() => {
    fetchHistorial();
  }, []);

  const fetchHistorial = async () => {
    try {
      const res = await api.get('/emociones/reportes');
      if (res.data.ok) {
        setHistorial(res.data.checkins || []);
      }
    } catch (err) {
      console.error('[Checkin] Error al cargar historial:', err);
    }
  };

  const getStressLabel = (val) => {
    if (val <= 3) return { label: 'Bajo (Relajado o bajo control)', color: '#76b900' };
    if (val <= 6) return { label: 'Moderado (Nivel normal de trabajo)', color: '#ffb300' };
    if (val <= 8) return { label: 'Alto (Presión constante)', color: '#ff9100' };
    return { label: 'Crítico (Riesgo de saturación o burnout)', color: '#ff1744' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emocionSeleccionada) return;

    setSubmitting(true);
    setSuccess(false);
    setAlertaGatillada(false);

    try {
      const res = await api.post('/emociones/checkin', {
        emocion_principal: emocionSeleccionada,
        nivel_estres: nivelEstres,
        comentario
      });

      if (res.data.ok) {
        setSuccess(true);
        setAlertaGatillada(res.data.alertaGenerada);
        setEmocionSeleccionada('');
        setNivelEstres(5);
        setComentario('');
        fetchHistorial();
      }
    } catch (err) {
      console.error('[Checkin] Error al registrar:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const stressInfo = getStressLabel(nivelEstres);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem', height: 'calc(100vh - 150px)', overflow: 'hidden' }}>
      {/* Formulario de Checkin */}
      <div className="glass-card" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <Smile size={28} color="#76b900" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Mi Bienestar Diario</h2>
        </div>

        <p style={{ color: '#8b96ad', fontSize: '0.95rem', marginBottom: '2rem' }}>
          Tómate 30 segundos para evaluar cómo te sientes hoy. Estas respuestas nos ayudan a monitorear la salud emocional del equipo de manera confidencial.
        </p>

        {success && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            padding: '1.25rem',
            borderRadius: '12px',
            backgroundColor: 'rgba(118, 185, 0, 0.08)',
            border: '1px solid rgba(118, 185, 0, 0.25)',
            color: '#76b900',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <CheckCircle size={20} />
              <span>¡Check-in registrado con éxito!</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#8b96ad' }}>
              {alertaGatillada 
                ? 'Hemos detectado que estás pasando por un momento de alta presión. Si lo deseas, puedes conversar con nuestro asistente inteligente o nuestro equipo de RRHH está disponible para apoyarte.'
                : 'Gracias por compartir tu estado. Sigue cuidando de ti el día de hoy.'}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Emoción principal */}
          <div>
            <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>
              ¿Cuál es tu emoción principal en este momento?
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
              {EMOCIONES.map((emo) => (
                <button
                  type="button"
                  key={emo.id}
                  onClick={() => setEmocionSeleccionada(emo.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem 0.5rem',
                    borderRadius: '12px',
                    background: emocionSeleccionada === emo.id ? 'rgba(118, 185, 0, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid',
                    borderColor: emocionSeleccionada === emo.id ? '#76b900' : 'rgba(255, 255, 255, 0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => {
                    if (emocionSeleccionada !== emo.id) {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (emocionSeleccionada !== emo.id) {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                    }
                  }}
                >
                  <span style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>{emo.emoji}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{emo.label}</span>
                  <span style={{ fontSize: '0.65rem', color: '#8b96ad', marginTop: '0.2rem' }}>{emo.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Nivel de Estrés */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <label className="form-label">Nivel de estrés laboral</label>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: stressInfo.color }}>
                {nivelEstres} / 10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              className="stress-slider"
              style={{
                width: '100%',
                height: '6px',
                borderRadius: '3px',
                background: 'rgba(255, 255, 255, 0.1)',
                outline: 'none',
                accentColor: stressInfo.color,
                cursor: 'pointer'
              }}
              value={nivelEstres}
              onChange={(e) => setNivelEstres(parseInt(e.target.value))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#8b96ad', marginTop: '0.5rem' }}>
              <span>Relajado (1)</span>
              <span style={{ color: stressInfo.color, fontWeight: 600 }}>{stressInfo.label}</span>
              <span>Saturado (10)</span>
            </div>

            {nivelEstres >= 8 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 23, 68, 0.08)',
                border: '1px solid rgba(255, 23, 68, 0.2)',
                color: '#ff1744',
                fontSize: '0.82rem',
                marginTop: '1rem'
              }}>
                <AlertTriangle size={16} />
                <span>¿Estás muy sobrecargado? Recuerda tomar micro-descansos o conversar con tu líder.</span>
              </div>
            )}
          </div>

          {/* Comentario Adicional */}
          <div className="form-group">
            <label className="form-label" htmlFor="comentario">
              ¿Quieres añadir algo sobre cómo te sientes? (Opcional)
            </label>
            <textarea
              id="comentario"
              placeholder="Detalla un poco el porqué de tu estado actual o si hay algo en lo que el equipo te pueda apoyar..."
              className="form-input"
              rows="3"
              style={{ resize: 'none', borderRadius: '8px' }}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
            />
          </div>

          {/* Botón de Enviar */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0.9rem', borderRadius: '8px', fontSize: '1rem', width: '200px', alignSelf: 'flex-start' }}
            disabled={submitting || !emocionSeleccionada}
          >
            {submitting ? 'Guardando...' : 'Enviar Check-in'}
          </button>
        </form>
      </div>

      {/* Historial de Checkins */}
      <div className="glass-card" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={18} color="#76b900" />
          Mi Historial Reciente
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {historial.map((check) => {
            const emoObj = EMOCIONES.find(e => e.id === check.emocion_principal.toLowerCase());
            const stressDetails = getStressLabel(check.nivel_estres);
            
            return (
              <div
                key={check.id}
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>{emoObj?.emoji || '📝'}</span>
                    <span style={{ textTransform: 'capitalize' }}>{check.emocion_principal}</span>
                  </span>
                  <span style={{ fontSize: '0.72rem', color: '#8b96ad' }}>
                    {new Date(check.fecha).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#8b96ad' }}>Estrés laboral:</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: stressDetails.color }}>
                    {check.nivel_estres} / 10
                  </span>
                </div>
                {check.comentario && (
                  <p style={{ fontSize: '0.8rem', color: '#8b96ad', fontStyle: 'italic', borderLeft: '2px solid rgba(255,255,255,0.06)', paddingLeft: '0.5rem' }}>
                    "{check.comentario}"
                  </p>
                )}
              </div>
            );
          })}

          {historial.length === 0 && (
            <div style={{ textAlign: 'center', color: '#8b96ad', fontSize: '0.85rem', marginTop: '2rem' }}>
              Aún no registras ningún check-in esta semana.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeCheckin;
