const express      = require('express');
const router       = express.Router();
const auth         = require('../middleware/auth');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller   = require('../controllers/attendance.controller');

// ── Employé ──────────────────────────────────────────────────
router.post('/check-in',     auth, isFirstLogin, controller.checkIn);
router.post('/break-start',  auth, isFirstLogin, controller.breakStart);
router.post('/break-end',    auth, isFirstLogin, controller.breakEnd);
router.post('/check-out',    auth, isFirstLogin, controller.checkOut);
router.get('/me/today',      auth, isFirstLogin, controller.getMyToday);
router.get('/me/history',    auth, isFirstLogin, controller.getMyHistory);

// ── Admin ────────────────────────────────────────────────────
router.get('/',              auth, isFirstLogin, controller.getAllToday);
router.get('/:userId',       auth, isFirstLogin, controller.getByUser);

module.exports = router;