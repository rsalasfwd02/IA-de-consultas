import React, { useState } from 'react';
import api from '../services/api';
import { FileText, CheckCircle, Star } from 'lucide-react';

const CATEGORIAS = [
  { id: 'satisfaccion', label: 'Satisfacción General', desc: '¿Qué tan conforme te sientes con tu puesto de trabajo?', labels: ['Insatisfecho', 'Neutral', 'Excelente'] },
  { id: 'carga_laboral', label: 'Carga de Trabajo', desc: '¿Cómo evalúas el volumen de tareas y los plazos de entrega?', labels: ['Saturado', 'Balanceado', 'Muy holgado'] },
  { id: 'liderazgo', label: 'Liderazgo y Dirección', desc: '¿Sientes apoyo, orientación y respeto de tus superiores?', labels: ['Deficiente', 'Aceptable', 'Excelente'] },
  { id: 'comunicacion', label: 'Comunicación Interna', desc: '¿Qué tan fluidas y transparentes son las coordinaciones del equipo?', labels: ['Bloqueada', 'Regular', 'Excelente'] }
];

const EmployeeSurvey = () => {
  const [scores, setScores] = useState({
    satisfaccion: 3,
    carga_laboral: 3,
    liderazgo: 3,
    comunicacion: 3
  });
  const [comentario, setComentario] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleScoreChange = (catId, val) => {
    setScores((prev) => ({ ...prev, [catId]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);

    try {
      const res = await api.post('/clima/encuesta', {
        satisfaccion: scores.satisfaccion,
        carga_laboral: scores.carga_laboral,
        liderazgo: scores.liderazgo,
        comunicacion: scores.comunicacion,
        comentario
      });

      if (res.data.ok) {
        setSuccess(true);
        setScores({
          satisfaccion: 3,
          carga_laboral: 3,
          liderazgo: 3,
          comunicacion: 3
        });
        setComentario('');
      }
    } catch (err) {
      console.error('[Encuesta] Error al enviar respuestas:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-card animate-fade-in" style={{ padding: '2.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1.25rem', marginBottom: '2rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #76b900, #5d9000)',
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 4px 15px rgba(118, 185, 0, 0.4)'
          }}>
            <FileText size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Encuesta de Clima Pulse</h2>
            <span style={{ fontSize: '0.8rem', color: '#8b96ad' }}>Tu opinión es anónima y construye mejores equipos</span>
          </div>
        </div>

        {success ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '3rem 1rem',
            gap: '1rem'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 230, 118, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#00e676',
              border: '1px solid rgba(0, 230, 118, 0.25)',
              marginBottom: '0.5rem'
            }}>
              <CheckCircle size={32} />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>¡Muchas gracias por participar!</h3>
            <p style={{ color: '#8b96ad', maxWidth: '480px', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Tus respuestas han sido compiladas en las estadísticas generales del clima organizacional. Recursos Humanos utilizará estas métricas agregadas para realizar mejoras en la carga laboral, los estilos de liderazgo y la integración.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="btn btn-secondary"
              style={{ marginTop: '1.5rem', borderRadius: '8px' }}
            >
              Enviar otra encuesta
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Categorías de calificación */}
            {CATEGORIAS.map((cat) => (
              <div
                key={cat.id}
                style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  border: '1px solid rgba(255, 255, 255, 0.03)'
                }}
              >
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '0.2rem' }}>
                    {cat.label}
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: '#8b96ad' }}>{cat.desc}</p>
                </div>

                {/* Score Selector (1-5) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#8b96ad', width: '80px' }}>{cat.labels[0]}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', flex: 1, justifyContent: 'center' }}>
                    {[1, 2, 3, 4, 5].map((val) => {
                      const selected = scores[cat.id] === val;
                      return (
                        <button
                          type="button"
                          key={val}
                          onClick={() => handleScoreChange(cat.id, val)}
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            backgroundColor: selected ? 'rgba(118, 185, 0, 0.15)' : 'rgba(255,255,255,0.02)',
                            color: selected ? '#76b900' : '#8b96ad',
                            border: '1px solid',
                            borderColor: selected ? '#76b900' : 'rgba(255,255,255,0.06)',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          onMouseEnter={(e) => {
                            if (!selected) {
                              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                              e.currentTarget.style.color = 'white';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!selected) {
                              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                              e.currentTarget.style.color = '#8b96ad';
                            }
                          }}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#8b96ad', width: '80px', textAlign: 'right' }}>{cat.labels[2]}</span>
                </div>
              </div>
            ))}

            {/* Comentario Abierto */}
            <div className="form-group">
              <label className="form-label" htmlFor="comentario">
                ¿Qué cambios o sugerencias propondrías para mejorar el clima en tu área? (Opcional)
              </label>
              <textarea
                id="comentario"
                placeholder="Escribe libremente cualquier sugerencia de mejora..."
                className="form-input"
                rows="4"
                style={{ resize: 'none', borderRadius: '8px' }}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-accent"
              style={{ padding: '0.9rem', borderRadius: '8px', fontSize: '1rem', width: '220px', alignSelf: 'flex-start' }}
              disabled={submitting}
            >
              {submitting ? 'Guardando encuesta...' : 'Enviar Respuestas'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default EmployeeSurvey;
