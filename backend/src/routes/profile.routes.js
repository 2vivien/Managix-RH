const express      = require('express');
const router       = express.Router();
const auth         = require('../middleware/auth');
const isFirstLogin = require('../middleware/isFirstLogin');
const controller   = require('../controllers/profile.controller');

router.get('/',  auth, isFirstLogin, controller.getMyProfile);
router.put('/',  auth, isFirstLogin, controller.updateMyProfile);

module.exports = router;