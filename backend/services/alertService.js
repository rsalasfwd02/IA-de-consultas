const { RiskAlert } = require('../models');

/**
 * Registra una alerta de riesgo en la base de datos.
 * @param {number} usuarioId - ID del usuario.
 * @param {string} tipoAlerta - Tipo de la alerta (ej: 'estres_alto', 'burnout', 'tristeza_constante', etc.)
 * @param {string} descripcion - Descripción o detalle de la alerta
 * @param {string} nivelRiesgo - Nivel del riesgo ('bajo', 'medio', 'alto', 'critico')
 * @returns {Promise<Object>} La alerta de riesgo creada
 */
const crearAlertaRiesgo = async (usuarioId, tipoAlerta, descripcion, nivelRiesgo = 'medio') => {
  try {
    const nuevaAlerta = await RiskAlert.create({
      usuario_id: usuarioId,
      tipo_alerta: tipoAlerta,
      descripcion,
      nivel_riesgo: nivelRiesgo,
      atendido: false,
      fecha: new Date()
    });
    console.log(`[Alert Service] Alerta de riesgo registrada con éxito para usuario ID ${usuarioId}. Tipo: ${tipoAlerta}, Nivel: ${nivelRiesgo}`);
    return nuevaAlerta;
  } catch (error) {
    console.error('[Alert Service] Error al registrar la alerta de riesgo:', error);
    throw error;
  }
};

/**
 * Evalúa los check-ins emocionales para generar alertas automáticas basadas en umbrales de estrés y emociones.
 * @param {number} usuarioId 
 * @param {string} emocion 
 * @param {number} nivelEstres 
 * @param {string} comentario 
 */
const evaluarYGenerarAlertaCheckin = async (usuarioId, emocion, nivelEstres, comentario) => {
  let requiereAlerta = false;
  let tipoAlerta = '';
  let nivelRiesgo = 'medio';
  let descripcion = '';

  const emocionLimplia = emocion.toLowerCase().trim();

  if (nivelEstres >= 8) {
    requiereAlerta = true;
    tipoAlerta = 'estres_alto';
    nivelRiesgo = nivelEstres >= 9 ? 'critico' : 'alto';
    descripcion = `Estrés extremo detectado en check-in diario (${nivelEstres}/10) con emoción principal '${emocion}'.`;
    if (comentario) {
      descripcion += ` Comentario del colaborador: "${comentario}"`;
    }
  } else if (['ansiedad', 'tristeza', 'frustración', 'cansancio', 'soledad', 'incertidumbre'].includes(emocionLimplia) && nivelEstres >= 6) {
    requiereAlerta = true;
    tipoAlerta = emocionLimplia === 'cansancio' ? 'burnout' : 'riesgo_emocional';
    nivelRiesgo = 'medio';
    descripcion = `Alerta socioemocional: Emoción reportada '${emocion}' combinada con nivel de estrés de ${nivelEstres}/10.`;
    if (comentario) {
      descripcion += ` Comentario del colaborador: "${comentario}"`;
    }
  }

  if (requiereAlerta) {
    return await crearAlertaRiesgo(usuarioId, tipoAlerta, descripcion, nivelRiesgo);
  }
  return null;
};

module.exports = {
  crearAlertaRiesgo,
  evaluarYGenerarAlertaCheckin
};
