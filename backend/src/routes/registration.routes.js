const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const isAdmin    = require('../middleware/isAdmin');
const controller = require('../controllers/registration.controller');

// ── Public ───────────────────────────────────────────────────
router.post('/request-otp', controller.requestRegistrationOTP);
router.post('/',          controller.submitRegistration);

// ── Admin uniquement ─────────────────────────────────────────
router.get('/',           auth, isAdmin, controller.getAllRegistrations);
router.get('/stats',      auth, isAdmin, controller.getStats);
router.post('/:id/approve', auth, isAdmin, controller.approveRegistration);
router.post('/:id/reject',  auth, isAdmin, controller.rejectRegistration);

module.exports = router;