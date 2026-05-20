const express = require('express');
const adminController = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Apply auth and role protection to all admin routes
router.use(protect);
router.use(authorize('administrador', 'rrhh'));

router.get('/dashboard', adminController.getDashboardMetrics);
router.get('/alertas', adminController.getAlertas);
router.put('/alertas/:id/atender', adminController.atenderAlerta);
router.get('/reportes/departamento', adminController.getReporteDepartamentos);

module.exports = router;
