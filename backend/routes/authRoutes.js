const express = require('express');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Middle validation checker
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

// Route definitions
router.post(
  '/register',
  [
    body('nombre').notEmpty().withMessage('El nombre es obligatorio'),
    body('apellido').notEmpty().withMessage('El apellido es obligatorio'),
    body('correo').isEmail().withMessage('Ingrese un correo electrónico válido'),
    body('contrasena').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('departamento').notEmpty().withMessage('El departamento es obligatorio'),
    body('fecha_ingreso').isDate().withMessage('La fecha de ingreso debe ser válida (YYYY-MM-DD)')
  ],
  validateFields,
  authController.register
);

router.post(
  '/login',
  [
    body('correo').isEmail().withMessage('Ingrese un correo electrónico válido'),
    body('contrasena').notEmpty().withMessage('La contraseña es obligatoria')
  ],
  validateFields,
  authController.login
);

router.get('/profile', protect, authController.profile);

module.exports = router;
