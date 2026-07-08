const asyncHandler = require('express-async-handler');
const { Parser } = require('json2csv');
const Application = require('../models/Application');

// @desc    Get all applications for user (search, filter, sort, paginate)
// @route   GET /api/applications
// @access  Private
const getApplications = asyncHandler(async (req, res) => {
  const {
    search,
    career,
    status,
    jobSource,
    priority,
    jobType,
    dateFrom,
    dateTo,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const query = { user: req.user._id };

  if (search) {
    query.$or = [
      { companyName: { $regex: search, $options: 'i' } },
      { position: { $regex: search, $options: 'i' } },
    ];
  }
  if (career) query.careerType = career;
  if (status) query.status = status;
  if (jobSource) query.jobSource = jobSource;
  if (priority) query.priority = priority;
  if (jobType) query.jobType = jobType;
  if (dateFrom || dateTo) {
    query.dateApplied = {};
    if (dateFrom) query.dateApplied.$gte = new Date(dateFrom);
    if (dateTo) query.dateApplied.$lte = new Date(dateTo);
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    company: { companyName: 1 },
    position: { position: 1 },
    status: { status: 1 },
  };

  const pageNum = Math.max(parseInt(page, 10), 1);
  const limitNum = Math.max(parseInt(limit, 10), 1);
  const skip = (pageNum - 1) * limitNum;

  const [applications, total] = await Promise.all([
    Application.find(query).sort(sortMap[sort] || sortMap.newest).skip(skip).limit(limitNum),
    Application.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: applications,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  res.json({ success: true, data: application });
});

// @desc    Create application
// @route   POST /api/applications
// @access  Private
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: application });
});

// @desc    Update application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  Object.assign(application, req.body);
  await application.save();
  res.json({ success: true, data: application });
});

// @desc    Update only the status (used by Kanban drag-and-drop)
// @route   PATCH /api/applications/:id/status
// @access  Private
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  application.status = status;
  await application.save();
  res.json({ success: true, data: application });
});

// @desc    Delete application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  res.json({ success: true, message: 'Application deleted' });
});

// @desc    Upload resume or cover letter file
// @route   POST /api/applications/:id/upload/:fileType(resume|coverLetter)
// @access  Private
const uploadApplicationFile = asyncHandler(async (req, res) => {
  const { fileType } = req.params;
  if (!['resume', 'coverLetter'].includes(fileType)) {
    res.status(400);
    throw new Error('Invalid file type. Use "resume" or "coverLetter"');
  }
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  const fileData = {
    filename: req.file.originalname,
    path: `/uploads/${req.file.filename}`,
    uploadedAt: new Date(),
  };

  if (fileType === 'resume') {
    application.resumeFile = fileData;
    application.resumeVersionHistory.push({
      versionName: req.body.versionName || `Version ${application.resumeVersionHistory.length + 1}`,
      filename: fileData.filename,
      path: fileData.path,
    });
  } else {
    application.coverLetterFile = fileData;
  }

  await application.save();
  res.json({ success: true, data: application });
});

// @desc    Export applications as CSV
// @route   GET /api/applications/export/csv
// @access  Private
const exportApplicationsCSV = asyncHandler(async (req, res) => {
  const applications = await Application.find({ user: req.user._id }).lean();

  const fields = [
    'companyName',
    'position',
    'careerType',
    'jobSource',
    'jobType',
    'status',
    'priority',
    'salary',
    'location',
    'dateApplied',
    'applicationDeadline',
    'interviewDate',
    'recruiterName',
    'recruiterEmail',
    'recruiterContactNumber',
  ];

  const parser = new Parser({ fields });
  const csv = parser.parse(applications);

  res.header('Content-Type', 'text/csv');
  res.attachment('applications.csv');
  res.send(csv);
});

// @desc    Import applications from CSV (array of parsed rows sent as JSON from frontend)
// @route   POST /api/applications/import
// @access  Private
const importApplications = asyncHandler(async (req, res) => {
  const { rows } = req.body;
  if (!Array.isArray(rows) || rows.length === 0) {
    res.status(400);
    throw new Error('No rows provided for import');
  }

  const docs = rows.map((row) => ({ ...row, user: req.user._id }));
  const created = await Application.insertMany(docs, { ordered: false });

  res.status(201).json({ success: true, data: created, count: created.length });
});

module.exports = {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
  uploadApplicationFile,
  exportApplicationsCSV,
  importApplications,
};
