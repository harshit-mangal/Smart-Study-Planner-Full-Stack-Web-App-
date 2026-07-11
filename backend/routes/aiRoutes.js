const express = require('express');
const router = express.Router();
const { generateSchedule, getSchedule, markSessionComplete, getInsights } = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/generate', generateSchedule);
router.get('/schedule', getSchedule);
router.get('/insights', getInsights);
router.put('/session/:id/complete', markSessionComplete);

module.exports = router;
