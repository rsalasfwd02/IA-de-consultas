import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Send, Bot, User, MessageCirclePlus, BrainCircuit, History } from 'lucide-react';

const EmployeeChat = () => {
  const [conversaciones, setConversaciones] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversaciones();
  }, []);

  useEffect(() => {
    if (activeConvId) {
      fetchHistorial(activeConvId);
    }
  }, [activeConvId]);

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversaciones = async () => {
    try {
      const res = await api.get('/chat/conversations');
      if (res.data.ok) {
        setConversaciones(res.data.conversaciones);
        if (res.data.conversaciones.length > 0 && !activeConvId) {
          setActiveConvId(res.data.conversaciones[0].id);
        }
      }
    } catch (err) {
      console.error('[Chat] Error al cargar conversaciones:', err);
    }
  };

  const fetchHistorial = async (convId) => {
    setLoadingHistory(true);
    try {
      const res = await api.get(`/chat/history/${convId}`);
      if (res.data.ok) {
        setMensajes(res.data.mensajes);
      }
    } catch (err) {
      console.error('[Chat] Error al cargar historial:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const iniciarNuevaConversacion = async () => {
    try {
      const res = await api.post('/chat/conversation');
      if (res.data.ok) {
        setConversaciones((prev) => [res.data.conversacion, ...prev]);
        setActiveConvId(res.data.conversacion.id);
        setMensajes([]);
      }
    } catch (err) {
      console.error('[Chat] Error al crear conversación:', err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim() || loading) return;

    const texto = nuevoMensaje.trim();
    setNuevoMensaje('');
    setLoading(true);

    // Mensaje optimista en pantalla
    const tempUserMsg = {
      id: Date.now(),
      emisor: 'usuario',
      mensaje: texto,
      fecha: new Date()
    };
    setMensajes((prev) => [...prev, tempUserMsg]);

    try {
      const res = await api.post('/chat/message', {
        conversacion_id: activeConvId,
        mensaje: texto
      });

      if (res.data.ok) {
        if (!activeConvId) {
          setActiveConvId(res.data.conversacion_id);
          fetchConversaciones();
        }
        setMensajes((prev) => {
          const filtered = prev.filter((m) => m.id !== tempUserMsg.id);
          return [...filtered, res.data.mensajeUsuario, res.data.respuestaIA];
        });
      }
    } catch (err) {
      console.error('[Chat] Error al enviar mensaje:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEmotionBadge = (emocion) => {
    if (!emocion) return null;
    const clean = emocion.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    let color = '#8b96ad';
    let bg = 'rgba(139, 150, 173, 0.12)';

    if (['alegria', 'entusiasmo', 'gratitud', 'orgullo', 'confianza'].includes(clean)) {
      color = '#00e676';
      bg = 'rgba(0, 230, 118, 0.12)';
    } else if (['estres', 'ansiedad', 'cansancio', 'frustracion', 'tristeza', 'enojo', 'soledad', 'burnout'].includes(clean)) {
      color = '#ff1744';
      bg = 'rgba(255, 23, 68, 0.12)';
    } else if (['calma'].includes(clean)) {
      color = '#76b900';
      bg = 'rgba(118, 185, 0, 0.12)';
    }

    return (
      <span style={{
        fontSize: '0.72rem',
        fontWeight: 600,
        color,
        backgroundColor: bg,
        padding: '0.2rem 0.6rem',
        borderRadius: '12px',
        border: `1px solid ${color}40`,
        display: 'inline-block',
        marginTop: '0.4rem',
        textTransform: 'capitalize'
      }}>
        Sentir detectado: {emocion}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', gap: '1.5rem', height: 'calc(100vh - 150px)' }}>
      {/* Columna Historial Izquierda */}
      <div className="glass-card" style={{ width: '280px', display: 'flex', flexDirection: 'column', padding: '1rem', flexShrink: 0 }}>
        <button className="btn btn-primary" onClick={iniciarNuevaConversacion} style={{ width: '100%', marginBottom: '1.25rem', padding: '0.7rem', borderRadius: '8px' }}>
          <MessageCirclePlus size={16} />
          Nuevo Chat
        </button>

        <h3 style={{ fontSize: '0.8rem', color: '#8b96ad', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={14} /> Historial
        </h3>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {conversaciones.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveConvId(conv.id)}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                border: '1px solid',
                borderColor: activeConvId === conv.id ? 'rgba(124, 77, 255, 0.25)' : 'rgba(255,255,255,0.03)',
                backgroundColor: activeConvId === conv.id ? 'rgba(124, 77, 255, 0.08)' : 'rgba(255,255,255,0.01)',
                color: activeConvId === conv.id ? 'white' : '#8b96ad',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '0.88rem',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '0.2rem', color: activeConvId === conv.id ? '#76b900' : 'white' }}>
                Conversación #{conv.id}
              </div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                {new Date(conv.fecha_inicio).toLocaleDateString()} - {new Date(conv.fecha_inicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </button>
          ))}
          {conversaciones.length === 0 && (
            <div style={{ textAlign: 'center', color: '#8b96ad', fontSize: '0.85rem', marginTop: '2rem' }}>
              No hay conversaciones activas.
            </div>
          )}
        </div>
      </div>

      {/* Caja de Chat Derecha */}
      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1.5rem', overflow: 'hidden' }}>
        {activeConvId ? (
          <>
            {/* Header del Chat */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: 'rgba(118, 185, 0, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#76b900'
              }}>
                <Bot size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>Asistente Consulta Garnier</h3>
                <span style={{ fontSize: '0.75rem', color: '#00e676', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#00e676', display: 'inline-block' }}></span>
                  Escucha Activa 24/7
                </span>
              </div>
            </div>

            {/* Área de Mensajes */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem', marginBottom: '1.25rem' }}>
              {loadingHistory ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <span style={{ color: '#8b96ad', fontSize: '0.9rem' }}>Cargando mensajes...</span>
                </div>
              ) : (
                mensajes.map((msg, i) => {
                  const isUser = msg.emisor === 'usuario';
                  return (
                    <div
                      key={msg.id || i}
                      className="animate-slide-up"
                      style={{
                        display: 'flex',
                        justifyContent: isUser ? 'flex-end' : 'flex-start',
                        gap: '0.75rem',
                        alignItems: 'flex-start'
                      }}
                    >
                      {!isUser && (
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(118, 185, 0, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#76b900',
                          flexShrink: 0
                        }}>
                          <Bot size={16} />
                        </div>
                      )}
                      <div style={{ maxWidth: '72%' }}>
                        <div style={{
                          padding: '0.85rem 1.2rem',
                          borderRadius: '12px',
                          borderTopRightRadius: isUser ? '4px' : '12px',
                          borderTopLeftRadius: isUser ? '12px' : '4px',
                          backgroundColor: isUser ? 'rgba(118, 185, 0, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                          border: isUser ? '1px solid rgba(118, 185, 0, 0.25)' : '1px solid rgba(255, 255, 255, 0.05)',
                          color: 'white',
                          fontSize: '0.95rem',
                          whiteSpace: 'pre-line'
                        }}>
                          {msg.mensaje}
                        </div>
                        {!isUser && msg.emocion_detectada && getEmotionBadge(msg.emocion_detectada)}
                      </div>
                      {isUser && (
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(118, 185, 0, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#76b900',
                          flexShrink: 0
                        }}>
                          <User size={16} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {loading && (
                <div style={{ display: 'flex', justifyContent: 'flex-start', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(118, 185, 0, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#76b900',
                    flexShrink: 0
                  }}>
                    <Bot size={16} />
                  </div>
                  <div style={{
                    padding: '0.85rem 1.2rem',
                    borderRadius: '12px',
                    borderTopLeftRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}>
                    <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#8b96ad', animation: 'blink 1.4s infinite both' }}></span>
                    <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#8b96ad', animation: 'blink 1.4s infinite both 0.2s' }}></span>
                    <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#8b96ad', animation: 'blink 1.4s infinite both 0.4s' }}></span>
                    <style>{`
                      @keyframes blink {
                        0% { opacity: .2; }
                        20% { opacity: 1; }
                        100% { opacity: .2; }
                      }
                    `}</style>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem' }}>
              <input
                type="text"
                placeholder="Escribe tu consulta o coméntame cómo te has sentido el día de hoy..."
                className="form-input"
                style={{ borderRadius: '8px' }}
                value={nuevoMensaje}
                onChange={(e) => setNuevoMensaje(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '0 1.25rem', borderRadius: '8px' }}
                disabled={loading || !nuevoMensaje.trim()}
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', textAlign: 'center', padding: '2rem' }}>
            <div style={{
              width: '70px',
              height: '70px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(118, 185, 0, 0.15), rgba(118, 185, 0, 0.05))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#76b900',
              border: '1px solid rgba(118, 185, 0, 0.25)'
            }}>
              <BrainCircuit size={36} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem' }}>Bienvenido al Chat de Consulta Garnier</h2>
              <p style={{ color: '#8b96ad', maxWidth: '460px', fontSize: '0.92rem' }}>
                Inicia una nueva conversación para preguntar sobre tus vacaciones, beneficios de la empresa o simplemente platicar sobre tu estado socioemocional.
              </p>
            </div>
            <button className="btn btn-primary" onClick={iniciarNuevaConversacion}>
              Iniciar Conversación
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeChat;
