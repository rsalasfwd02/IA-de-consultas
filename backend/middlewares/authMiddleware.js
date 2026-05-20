const jwt = require('jsonwebtoken');
const { User } = require('../models');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_for_hr_assistant_12345');

      // Get user from DB, exclude password
      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['contrasena'] }
      });

      if (!req.user) {
        return res.status(401).json({
          ok: false,
          error: 'Usuario no encontrado'
        });
      }

      if (req.user.estado === 'inactivo') {
        return res.status(403).json({
          ok: false,
          error: 'Su cuenta está inactiva. Contacte a Recursos Humanos.'
        });
      }

      return next();
    } catch (error) {
      console.error('[AuthMiddleware] Error al verificar token:', error);
      return res.status(401).json({
        ok: false,
        error: 'No autorizado, token inválido o expirado'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      ok: false,
      error: 'No autorizado, no se proporcionó un token'
    });
  }
};

module.exports = { protect };
