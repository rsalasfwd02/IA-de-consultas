const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        ok: false,
        error: 'No autenticado. Usuario no disponible.'
      });
    }

    if (!allowedRoles.includes(req.user.rol)) {
      return res.status(403).json({
        ok: false,
        error: `Acceso prohibido. Requiere uno de los siguientes roles: [${allowedRoles.join(', ')}]. Su rol actual es: [${req.user.rol}].`
      });
    }

    next();
  };
};

module.exports = { authorize };
