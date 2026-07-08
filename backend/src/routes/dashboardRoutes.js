const express = require('express');
const { getSummary, getStatistics, getGoalProgress } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/summary', getSummary);
router.get('/statistics', getStatistics);
router.get('/goals', getGoalProgress);

module.exports = router;
