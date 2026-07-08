const express = require('express');
const {
  getNotifications,
  syncNotifications,
  markAsRead,
  createNotification,
  deleteNotification,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.route('/').get(getNotifications).post(createNotification);
router.post('/sync', syncNotifications);
router.patch('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;
