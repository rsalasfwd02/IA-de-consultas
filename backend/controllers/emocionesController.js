const { EmotionalCheckin } = require('../models');
const { evaluarYGenerarAlertaCheckin } = require('../services/alertService');

// Registrar un nuevo check-in emocional
exports.registrarCheckin = async (req, res, next) => {
  try {
    const { emocion_principal, nivel_estres, comentario } = req.body;
    const usuarioId = req.user.id;

    // Validación básica en controlador (también se reforzará con express-validator)
    if (!emocion_principal || nivel_estres === undefined) {
      return res.status(400).json({
        ok: false,
        error: 'emocion_principal y nivel_estres son obligatorios'
      });
    }

    const checkin = await EmotionalCheckin.create({
      usuario_id: usuarioId,
      emocion_principal,
      nivel_estres: parseInt(nivel_estres),
      comentario,
      fecha: new Date()
    });

    // Evaluar si califica para generar una alerta de riesgo socioemocional
    const alertaGenerada = await evaluarYGenerarAlertaCheckin(
      usuarioId,
      emocion_principal,
      parseInt(nivel_estres),
      comentario
    );

    return res.status(201).json({
      ok: true,
      checkin,
      alertaGenerada: alertaGenerada ? true : false,
      alerta: alertaGenerada
    });
  } catch (error) {
    next(error);
  }
};

// Obtener reportes e historial del usuario
exports.getReportes = async (req, res, next) => {
  try {
    const checkins = await EmotionalCheckin.findAll({
      where: { usuario_id: req.user.id },
      order: [['fecha', 'DESC']],
      limit: 30 // Últimos 30 check-ins
    });

    return res.json({
      ok: true,
      checkins
    });
  } catch (error) {
    next(error);
  }
};
