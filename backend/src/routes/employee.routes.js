const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const isAdmin    = require('../middleware/isAdmin');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller = require('../controllers/employee.controller');

// ── Admin uniquement ─────────────────────────────────────────
router.get('/',        auth, isAdmin, isFirstLogin, controller.getAllEmployees);
router.get('/stats',   auth, isAdmin, isFirstLogin, controller.getStats);
router.get('/:id',     auth, isAdmin, isFirstLogin, controller.getEmployeeById);
router.put('/:id',     auth, isAdmin, isFirstLogin, controller.updateEmployee);
router.delete('/:id',  auth, isAdmin, isFirstLogin, controller.deleteEmployee);

module.exports = router;