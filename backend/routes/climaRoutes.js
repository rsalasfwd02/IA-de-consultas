const express = require('express');
const { body, validationResult } = require('express-validator');
const climaController = require('../controllers/climaController');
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

router.use(protect);

router.post(
  '/encuesta',
  [
    body('satisfaccion').isInt({ min: 1, max: 5 }).withMessage('La satisfacción debe ser un entero entre 1 y 5'),
    body('carga_laboral').isInt({ min: 1, max: 5 }).withMessage('La carga laboral debe ser un entero entre 1 y 5'),
    body('liderazgo').isInt({ min: 1, max: 5 }).withMessage('El liderazgo debe ser un entero entre 1 y 5'),
    body('comunicacion').isInt({ min: 1, max: 5 }).withMessage('La comunicación debe ser un entero entre 1 y 5')
  ],
  validateFields,
  climaController.registrarEncuesta
);

router.get('/reportes', climaController.getReportes);

module.exports = router;
