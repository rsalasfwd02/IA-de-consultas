const express = require('express');
const authRoutes = require('./authRoutes');
const chatRoutes = require('./chatRoutes');
const emocionesRoutes = require('./emocionesRoutes');
const climaRoutes = require('./climaRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

// Register sub-routers
router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);
router.use('/emociones', emocionesRoutes);
router.use('/clima', climaRoutes);
router.use('/admin', adminRoutes);

// General health check route
router.get('/health', (req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    timestamp: new Date()
  });
});

module.exports = router;
