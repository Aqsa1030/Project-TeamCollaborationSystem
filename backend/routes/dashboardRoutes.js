const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
  getStats,
  getRecentActivities,
} = require('../controllers/dashboardController');

router.get('/stats', protect, getStats);
router.get('/activities', protect, getRecentActivities);

module.exports = router;
