const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/statsController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/dashboard', getDashboardStats);

module.exports = router;
