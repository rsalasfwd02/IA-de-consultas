const { Conversation, Message } = require('../models');
const { procesarMensajeConIA } = require('../services/groqService');
const { crearAlertaRiesgo } = require('../services/alertService');

// Iniciar una conversación manualmente
exports.createConversation = async (req, res, next) => {
  try {
    const nuevaConv = await Conversation.create({
      usuario_id: req.user.id,
      fecha_inicio: new Date(),
      estado: 'activa'
    });

    return res.status(201).json({
      ok: true,
      conversacion: nuevaConv
    });
  } catch (error) {
    next(error);
  }
};

// Listar conversaciones del usuario autenticado
exports.getConversations = async (req, res, next) => {
  try {
    const conversaciones = await Conversation.findAll({
      where: { usuario_id: req.user.id },
      order: [['fecha_inicio', 'DESC']]
    });

    return res.json({
      ok: true,
      conversaciones
    });
  } catch (error) {
    next(error);
  }
};

// Enviar un mensaje y recibir respuesta de la IA
exports.sendMessage = async (req, res, next) => {
  try {
    const { conversacion_id, mensaje } = req.body;
    const usuarioId = req.user.id;

    if (!mensaje || mensaje.trim() === '') {
      return res.status(400).json({
        ok: false,
        error: 'El contenido del mensaje es obligatorio'
      });
    }

    let convId = conversacion_id;

    // Si no se provee conversacion_id, creamos una nueva de manera automática
    if (!convId) {
      const nuevaConv = await Conversation.create({
        usuario_id: usuarioId,
        fecha_inicio: new Date(),
        estado: 'activa'
      });
      convId = nuevaConv.id;
    } else {
      // Verificar existencia y propiedad de la conversación
      const conv = await Conversation.findOne({
        where: { id: convId, usuario_id: usuarioId }
      });
      if (!conv) {
        return res.status(404).json({
          ok: false,
          error: 'Conversación no encontrada o no pertenece a su usuario'
        });
      }

      // Si estaba cerrada, la reactivamos
      if (conv.estado === 'finalizada') {
        conv.estado = 'activa';
        conv.fecha_fin = null;
        await conv.save();
      }
    }

    // 1. Guardar mensaje del usuario
    const userMsg = await Message.create({
      conversacion_id: convId,
      emisor: 'usuario',
      mensaje: mensaje.trim(),
      fecha: new Date()
    });

    // 2. Obtener historial previo para contexto de la IA (últimos 15 mensajes)
    const prevMessages = await Message.findAll({
      where: { conversacion_id: convId },
      order: [['fecha', 'ASC']],
      limit: 15
    });

    const history = prevMessages.map((msg) => ({
      role: msg.emisor === 'usuario' ? 'user' : 'assistant',
      content: msg.mensaje
    }));

    // 3. Procesar mediante Groq Service
    const aiResult = await procesarMensajeConIA(history);

    // 4. Guardar respuesta de la IA
    const aiMsg = await Message.create({
      conversacion_id: convId,
      emisor: 'ia',
      mensaje: aiResult.respuesta,
      emocion_detectada: aiResult.emocion_detectada || 'neutral',
      fecha: new Date()
    });

    // 5. Evaluar y gatillar alerta de riesgo en caso de detectarse anomalía socioemocional severa
    let alertaGenerada = null;
    if (aiResult.alerta_riesgo) {
      const nivelRiesgo = aiResult.nivel_estres >= 9 ? 'critico' : (aiResult.nivel_estres >= 7 ? 'alto' : 'medio');
      alertaGenerada = await crearAlertaRiesgo(
        usuarioId,
        aiResult.tipo_alerta || 'riesgo_emocional',
        aiResult.descripcion_alerta || `Conversación de chat con indicios de riesgo. Emoción: ${aiResult.emocion_detectada}`,
        nivelRiesgo
      );
    }

    return res.json({
      ok: true,
      conversacion_id: convId,
      mensajeUsuario: userMsg,
      respuestaIA: aiMsg,
      analisis: {
        emocion_detectada: aiResult.emocion_detectada,
        nivel_estres: aiResult.nivel_estres,
        alerta_riesgo: aiResult.alerta_riesgo,
        alerta: alertaGenerada
      }
    });
  } catch (error) {
    next(error);
  }
};

// Historial de mensajes de una conversación específica
exports.getHistory = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const usuarioId = req.user.id;

    // Validar acceso
    const conv = await Conversation.findOne({
      where: { id: conversationId, usuario_id: usuarioId }
    });

    if (!conv) {
      return res.status(404).json({
        ok: false,
        error: 'Conversación no encontrada'
      });
    }

    const mensajes = await Message.findAll({
      where: { conversacion_id: conversationId },
      order: [['fecha', 'ASC']]
    });

    return res.json({
      ok: true,
      conversacion: conv,
      mensajes
    });
  } catch (error) {
    next(error);
  }
};
