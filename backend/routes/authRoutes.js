const express = require('express');
const router = express.Router();
const { register, login, me, forgotPassword, resetPassword, guest, updatePreferences } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/guest', guest);
router.get('/me', authMiddleware, me);
router.put('/preferences', authMiddleware, updatePreferences);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
