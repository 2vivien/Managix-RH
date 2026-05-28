const express      = require('express');
const router       = express.Router();
const auth         = require('../middleware/auth');
const isAdmin      = require('../middleware/isAdmin');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller   = require('../controllers/report.controller');

router.get('/', auth, isAdmin, isFirstLogin, controller.generateReport);

module.exports = router;