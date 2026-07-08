const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');
const Application = require('../models/Application');

// @desc    Get all notifications for user
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ dueDate: 1 })
    .populate('relatedApplication', 'companyName position');
  res.json({ success: true, data: notifications });
});

// @desc    Regenerate notifications from upcoming interview dates & deadlines
//          (call this on dashboard load; it's idempotent-ish - clears & rebuilds upcoming ones)
// @route   POST /api/notifications/sync
// @access  Private
const syncNotifications = asyncHandler(async (req, res) => {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const applications = await Application.find({
    user: req.user._id,
    $or: [
      { interviewDate: { $gte: now, $lte: in7Days } },
      { applicationDeadline: { $gte: now, $lte: in7Days } },
    ],
  });

  // Remove old auto-generated future notifications to avoid duplicates
  await Notification.deleteMany({ user: req.user._id, dueDate: { $gte: now } });

  const toCreate = [];
  applications.forEach((app) => {
    if (app.interviewDate && app.interviewDate >= now && app.interviewDate <= in7Days) {
      toCreate.push({
        user: req.user._id,
        type: 'Interview',
        message: `Interview with ${app.companyName} for ${app.position}`,
        relatedApplication: app._id,
        dueDate: app.interviewDate,
      });
    }
    if (app.applicationDeadline && app.applicationDeadline >= now && app.applicationDeadline <= in7Days) {
      toCreate.push({
        user: req.user._id,
        type: 'Deadline',
        message: `Application deadline for ${app.companyName} - ${app.position}`,
        relatedApplication: app._id,
        dueDate: app.applicationDeadline,
      });
    }
  });

  const created = await Notification.insertMany(toCreate);
  res.json({ success: true, data: created });
});

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }
  notification.isRead = true;
  await notification.save();
  res.json({ success: true, data: notification });
});

// @desc    Create a manual follow-up reminder
// @route   POST /api/notifications
// @access  Private
const createNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: notification });
});

const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }
  res.json({ success: true, message: 'Notification deleted' });
});

module.exports = {
  getNotifications,
  syncNotifications,
  markAsRead,
  createNotification,
  deleteNotification,
};
