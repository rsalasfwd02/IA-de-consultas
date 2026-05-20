const { User, EmotionalCheckin, ClimateSurvey, RiskAlert, Message, sequelize } = require('../models');
const { Op } = require('sequelize');

// Obtener métricas generales para el dashboard administrativo
exports.getDashboardMetrics = async (req, res, next) => {
  try {
    // 1. Estadísticas de usuarios
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { estado: 'activo' } });

    // 2. Estadísticas de alertas de riesgo
    const totalAlerts = await RiskAlert.count();
    const pendingAlerts = await RiskAlert.count({ where: { atendido: false } });

    // 3. Promedios del clima organizacional general
    const climateAverages = await ClimateSurvey.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('satisfaccion')), 'satisfaccion_promedio'],
        [sequelize.fn('AVG', sequelize.col('carga_laboral')), 'carga_laboral_promedio'],
        [sequelize.fn('AVG', sequelize.col('liderazgo')), 'liderazgo_promedio'],
        [sequelize.fn('AVG', sequelize.col('comunicacion')), 'comunicacion_promedio'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_encuestas']
      ],
      raw: true
    });

    // 4. Emociones más frecuentes en checkins diarios
    const emotionsCheckins = await EmotionalCheckin.findAll({
      attributes: [
        'emocion_principal',
        [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']
      ],
      group: ['emocion_principal'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 5,
      raw: true
    });

    // 5. Emociones más frecuentes detectadas por la IA en el chat
    const emotionsChat = await Message.findAll({
      where: {
        emisor: 'ia',
        emocion_detectada: { [Op.ne]: null }
      },
      attributes: [
        'emocion_detectada',
        [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']
      ],
      group: ['emocion_detectada'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 5,
      raw: true
    });

    // 6. Alertas críticas recientes desatendidas (límite 5)
    const recentAlerts = await RiskAlert.findAll({
      where: { atendido: false },
      include: [{
        model: User,
        as: 'usuario',
        attributes: ['id', 'nombre', 'apellido', 'departamento']
      }],
      order: [['fecha', 'DESC']],
      limit: 5
    });

    return res.json({
      ok: true,
      metricas: {
        usuarios: {
          total: totalUsers,
          activos: activeUsers
        },
        alertas: {
          total: totalAlerts,
          pendientes: pendingAlerts,
          recientes: recentAlerts
        },
        climaGeneral: {
          satisfaccion: parseFloat(climateAverages.satisfaccion_promedio || 0).toFixed(2),
          carga_laboral: parseFloat(climateAverages.carga_laboral_promedio || 0).toFixed(2),
          liderazgo: parseFloat(climateAverages.liderazgo_promedio || 0).toFixed(2),
          comunicacion: parseFloat(climateAverages.comunicacion_promedio || 0).toFixed(2),
          totalEncuestas: parseInt(climateAverages.total_encuestas || 0)
        },
        emocionesFrecuentes: {
          checkins: emotionsCheckins,
          chats: emotionsChat
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Obtener todas las alertas de riesgo
exports.getAlertas = async (req, res, next) => {
  try {
    const alertas = await RiskAlert.findAll({
      include: [{
        model: User,
        as: 'usuario',
        attributes: ['id', 'nombre', 'apellido', 'correo', 'departamento', 'fecha_ingreso']
      }],
      order: [['fecha', 'DESC']]
    });

    return res.json({
      ok: true,
      alertas
    });
  } catch (error) {
    next(error);
  }
};

// Marcar una alerta como atendida
exports.atenderAlerta = async (req, res, next) => {
  try {
    const { id } = req.params;
    const alerta = await RiskAlert.findByPk(id);

    if (!alerta) {
      return res.status(404).json({
        ok: false,
        error: 'Alerta de riesgo no encontrada'
      });
    }

    alerta.atendido = true;
    await alerta.save();

    return res.json({
      ok: true,
      mensaje: 'Alerta marcada como atendida/resuelta',
      alerta
    });
  } catch (error) {
    next(error);
  }
};

// Obtener análisis del clima y emociones agrupado por departamento
exports.getReporteDepartamentos = async (req, res, next) => {
  try {
    // Promedios de clima por departamento
    const climaDepartamentos = await ClimateSurvey.findAll({
      attributes: [
        [sequelize.col('usuario.departamento'), 'departamento'],
        [sequelize.fn('AVG', sequelize.col('satisfaccion')), 'satisfaccion_promedio'],
        [sequelize.fn('AVG', sequelize.col('carga_laboral')), 'carga_laboral_promedio'],
        [sequelize.fn('AVG', sequelize.col('liderazgo')), 'liderazgo_promedio'],
        [sequelize.fn('AVG', sequelize.col('comunicacion')), 'comunicacion_promedio'],
        [sequelize.fn('COUNT', sequelize.col('ClimateSurvey.id')), 'total_encuestas']
      ],
      include: [{
        model: User,
        as: 'usuario',
        attributes: []
      }],
      group: [sequelize.col('usuario.departamento')],
      raw: true
    });

    // Formatear promedios a decimales legibles
    const climaFormateado = climaDepartamentos.map((d) => ({
      departamento: d.departamento || 'Sin Especificar',
      satisfaccion: parseFloat(d.satisfaccion_promedio || 0).toFixed(2),
      carga_laboral: parseFloat(d.carga_laboral_promedio || 0).toFixed(2),
      liderazgo: parseFloat(d.liderazgo_promedio || 0).toFixed(2),
      comunicacion: parseFloat(d.comunicacion_promedio || 0).toFixed(2),
      totalEncuestas: parseInt(d.total_encuestas || 0)
    }));

    // Frecuencia de emociones por departamento
    const emocionesDepartamentos = await EmotionalCheckin.findAll({
      attributes: [
        [sequelize.col('usuario.departamento'), 'departamento'],
        'emocion_principal',
        [sequelize.fn('COUNT', sequelize.col('EmotionalCheckin.id')), 'total']
      ],
      include: [{
        model: User,
        as: 'usuario',
        attributes: []
      }],
      group: [sequelize.col('usuario.departamento'), 'emocion_principal'],
      raw: true
    });

    // Consolidar reportes
    const reporteConsolidado = climaFormateado.map((depClima) => {
      const emocionesDep = emocionesDepartamentos
        .filter((e) => e.departamento === depClima.departamento)
        .sort((a, b) => b.total - a.total);

      const emocionMasFrecuente = emocionesDep.length > 0 ? emocionesDep[0].emocion_principal : 'Ninguna';

      return {
        ...depClima,
        emocionMasFrecuente,
        desgloseEmociones: emocionesDep.map((e) => ({
          emocion: e.emocion_principal,
          cantidad: parseInt(e.total)
        }))
      };
    });

    return res.json({
      ok: true,
      reporteDepartamentos: reporteConsolidado
    });
  } catch (error) {
    next(error);
  }
};
