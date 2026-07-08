const asyncHandler = require('express-async-handler');
const Application = require('../models/Application');

// Status bucket mapping for the dashboard summary cards
const INTERVIEW_STATUSES = ['HR Interview', 'Technical Interview', 'Final Interview'];
const PENDING_STATUSES = ['Wishlist', 'Applied'];

// @desc    Get dashboard summary stats
// @route   GET /api/dashboard/summary
// @access  Private
const getSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    total,
    civilEngineering,
    webDeveloper,
    pending,
    interview,
    technicalExam,
    offer,
    rejected,
    accepted,
  ] = await Promise.all([
    Application.countDocuments({ user: userId }),
    Application.countDocuments({ user: userId, careerType: 'Civil Engineer' }),
    Application.countDocuments({ user: userId, careerType: 'Web Developer' }),
    Application.countDocuments({ user: userId, status: { $in: PENDING_STATUSES } }),
    Application.countDocuments({ user: userId, status: { $in: INTERVIEW_STATUSES } }),
    Application.countDocuments({ user: userId, status: 'Technical Exam' }),
    Application.countDocuments({ user: userId, status: 'Job Offer' }),
    Application.countDocuments({ user: userId, status: 'Rejected' }),
    Application.countDocuments({ user: userId, status: 'Accepted' }),
  ]);

  // Upcoming interviews (next 14 days)
  const now = new Date();
  const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const upcomingInterviews = await Application.find({
    user: userId,
    interviewDate: { $gte: now, $lte: in14Days },
  })
    .select('companyName position interviewDate status')
    .sort({ interviewDate: 1 })
    .limit(10);

  // Monthly applications chart (last 12 months)
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyRaw = await Application.aggregate([
    { $match: { user: userId, createdAt: { $gte: twelveMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Build a full 12-month series (fill in zero months)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyChart = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(twelveMonthsAgo);
    d.setMonth(d.getMonth() + i);
    const match = monthlyRaw.find((m) => m._id.year === d.getFullYear() && m._id.month === d.getMonth() + 1);
    monthlyChart.push({
      label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
      count: match ? match.count : 0,
    });
  }

  res.json({
    success: true,
    data: {
      total,
      civilEngineering,
      webDeveloper,
      pending,
      interview,
      technicalExam,
      offer,
      rejected,
      accepted,
      upcomingInterviews,
      monthlyChart,
    },
  });
});

// @desc    Get statistics page data (success rate, offer rate, interview rate, by-career breakdown)
// @route   GET /api/dashboard/statistics
// @access  Private
const getStatistics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const total = await Application.countDocuments({ user: userId });
  const offers = await Application.countDocuments({ user: userId, status: { $in: ['Job Offer', 'Accepted'] } });
  const interviewed = await Application.countDocuments({
    user: userId,
    status: { $in: [...INTERVIEW_STATUSES, 'Technical Exam', 'Job Offer', 'Accepted', 'Rejected'] },
  });
  const rejected = await Application.countDocuments({ user: userId, status: 'Rejected' });

  const byCareer = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$careerType', count: { $sum: 1 } } },
  ]);

  const byStatus = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const successRate = total > 0 ? Number(((offers / total) * 100).toFixed(1)) : 0;
  const offerRate = total > 0 ? Number(((offers / total) * 100).toFixed(1)) : 0;
  const interviewRate = total > 0 ? Number(((interviewed / total) * 100).toFixed(1)) : 0;
  const rejectionRate = total > 0 ? Number(((rejected / total) * 100).toFixed(1)) : 0;

  res.json({
    success: true,
    data: {
      total,
      successRate,
      offerRate,
      interviewRate,
      rejectionRate,
      byCareer,
      byStatus,
    },
  });
});

// @desc    Weekly & monthly goal progress
// @route   GET /api/dashboard/goals
// @access  Private
const getGoalProgress = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = req.user;

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [weeklyCount, monthlyCount] = await Promise.all([
    Application.countDocuments({ user: userId, createdAt: { $gte: startOfWeek } }),
    Application.countDocuments({ user: userId, createdAt: { $gte: startOfMonth } }),
  ]);

  res.json({
    success: true,
    data: {
      weekly: { current: weeklyCount, goal: user.weeklyGoal },
      monthly: { current: monthlyCount, goal: user.monthlyGoal },
    },
  });
});

module.exports = { getSummary, getStatistics, getGoalProgress };
