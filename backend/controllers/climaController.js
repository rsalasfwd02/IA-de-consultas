const { ClimateSurvey } = require('../models');

// Registrar una encuesta de clima (Pulse Survey)
exports.registrarEncuesta = async (req, res, next) => {
  try {
    const { satisfaccion, carga_laboral, liderazgo, comunicacion, comentario } = req.body;
    const usuarioId = req.user.id;

    const nuevaEncuesta = await ClimateSurvey.create({
      usuario_id: usuarioId,
      satisfaccion: parseInt(satisfaccion),
      carga_laboral: parseInt(carga_laboral),
      liderazgo: parseInt(liderazgo),
      comunicacion: parseInt(comunicacion),
      comentario,
      fecha: new Date()
    });

    return res.status(201).json({
      ok: true,
      encuesta: nuevaEncuesta
    });
  } catch (error) {
    next(error);
  }
};

// Obtener encuestas anteriores del propio colaborador
exports.getReportes = async (req, res, next) => {
  try {
    const encuestas = await ClimateSurvey.findAll({
      where: { usuario_id: req.user.id },
      order: [['fecha', 'DESC']],
      limit: 10
    });

    return res.json({
      ok: true,
      encuestas
    });
  } catch (error) {
    next(error);
  }
};
