const express      = require('express');
const router       = express.Router();
const auth         = require('../middleware/auth');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller   = require('../controllers/notification.controller');

router.get('/',         auth, isFirstLogin, controller.getMyNotifications);
router.put('/:id/read', auth, isFirstLogin, controller.markAsRead);
router.put('/read-all', auth, isFirstLogin, controller.markAllAsRead);

module.exports = router;