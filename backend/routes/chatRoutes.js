const express = require('express');
const chatController = require('../controllers/chatController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Apply authentication middleware to all chat routes
router.use(protect);

router.post('/conversation', chatController.createConversation);
router.get('/conversations', chatController.getConversations);
router.post('/message', chatController.sendMessage);
router.get('/history/:conversationId', chatController.getHistory);

module.exports = router;
