const express      = require('express');
const router       = express.Router();
const auth         = require('../middleware/auth');
const isAdmin      = require('../middleware/isAdmin');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller   = require('../controllers/leave.controller');

// ── Employé ──────────────────────────────────────────────────
router.post('/',         auth, isFirstLogin, controller.createLeave);
router.get('/me',        auth, isFirstLogin, controller.getMyLeaves);

// ── Admin ────────────────────────────────────────────────────
router.get('/',          auth, isAdmin, isFirstLogin, controller.getAllLeaves);
router.get('/stats',     auth, isAdmin, isFirstLogin, controller.getStats);
router.post('/:id/approve', auth, isAdmin, isFirstLogin, controller.approveLeave);
router.post('/:id/reject',  auth, isAdmin, isFirstLogin, controller.rejectLeave);

module.exports = router;