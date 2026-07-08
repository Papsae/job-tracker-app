const express = require('express');
const { body } = require('express-validator');
const {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
  uploadApplicationFile,
  exportApplicationsCSV,
  importApplications,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(protect);

const createValidation = [
  body('companyName').trim().notEmpty().withMessage('Company name is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('careerType').isIn(['Civil Engineer', 'Web Developer']).withMessage('Invalid career type'),
  body('jobSource')
    .isIn(['LinkedIn', 'JobStreet', 'Indeed', 'Kalibrr', 'Company Website', 'Referral'])
    .withMessage('Invalid job source'),
  body('jobType')
    .isIn(['Full-time', 'Contract', 'Remote', 'Hybrid', 'Onsite'])
    .withMessage('Invalid job type'),
];

// IMPORTANT: specific routes before /:id
router.get('/export/csv', exportApplicationsCSV);
router.post('/import', importApplications);

router.route('/').get(getApplications).post(createValidation, validate, createApplication);

router
  .route('/:id')
  .get(getApplication)
  .put(updateApplication)
  .delete(deleteApplication);

router.patch('/:id/status', body('status').notEmpty(), validate, updateApplicationStatus);

router.post('/:id/upload/:fileType', upload.single('file'), uploadApplicationFile);

module.exports = router;
