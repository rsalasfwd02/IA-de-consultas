const express = require('express');
const { body, validationResult } = require('express-validator');
const emocionesController = require('../controllers/emocionesController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

const validateFields = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      errors: errors.array().map((err) => ({ campo: err.path, mensaje: err.msg }))
    });
  }
  next();
};

// Emociones especificadas por el requerimiento
const EMOCIONES_PERMITIDAS = [
  'alegría', 'entusiasmo', 'calma', 'orgullo', 'confianza',
  'ansiedad', 'estrés', 'frustración', 'tristeza', 'enojo',
  'cansancio', 'incertidumbre', 'soledad', 'gratitud'
];

// Validar normalizando acentos
const validarEmocion = (value) => {
  if (!value) return false;
  const normalizada = value.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const mapeoPermitido = EMOCIONES_PERMITIDAS.map(e => e.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  return mapeoPermitido.includes(normalizada);
};

router.use(protect);

router.post(
  '/checkin',
  [
    body('emocion_principal')
      .notEmpty().withMessage('La emoción principal es obligatoria')
      .custom(validarEmocion)
      .withMessage(`La emoción debe ser una válida: ${EMOCIONES_PERMITIDAS.join(', ')}`),
    body('nivel_estres')
      .isInt({ min: 1, max: 10 }).withMessage('El nivel de estrés debe ser un número entero del 1 al 10')
  ],
  validateFields,
  emocionesController.registrarCheckin
);

router.get('/reportes', emocionesController.getReportes);

module.exports = router;
