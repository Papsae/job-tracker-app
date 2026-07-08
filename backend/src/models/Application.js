const mongoose = require('mongoose');

const STATUS_VALUES = [
  'Wishlist',
  'Applied',
  'HR Interview',
  'Technical Interview',
  'Technical Exam',
  'Final Interview',
  'Job Offer',
  'Accepted',
  'Rejected',
];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
    },
    careerType: {
      type: String,
      enum: ['Civil Engineer', 'Web Developer'],
      required: true,
    },
    jobSource: {
      type: String,
      enum: ['LinkedIn', 'JobStreet', 'Indeed', 'Kalibrr', 'Company Website', 'Referral'],
      required: true,
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Contract', 'Remote', 'Hybrid', 'Onsite'],
      required: true,
    },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: 'Wishlist',
      index: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    salary: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    dateApplied: {
      type: Date,
    },
    applicationDeadline: {
      type: Date,
    },
    interviewDate: {
      type: Date,
    },
    recruiterName: {
      type: String,
      trim: true,
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    recruiterContactNumber: {
      type: String,
      trim: true,
    },
    resumeVersionUsed: {
      type: String,
      trim: true,
    },
    coverLetterUsed: {
      type: Boolean,
      default: false,
    },
    portfolioLink: {
      type: String,
      trim: true,
    },
    jobDescription: {
      type: String,
    },
    notes: {
      type: String,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    savedListing: {
      type: Boolean,
      default: false, // for "Saved Job Listings" bonus feature
    },
    resumeFile: {
      filename: String,
      path: String,
      uploadedAt: Date,
    },
    coverLetterFile: {
      filename: String,
      path: String,
      uploadedAt: Date,
    },
    // History of status changes -> powers "Interview Timeline"
    statusHistory: [
      {
        status: { type: String, enum: STATUS_VALUES },
        changedAt: { type: Date, default: Date.now },
      },
    ],
    // Resume version history bonus feature
    resumeVersionHistory: [
      {
        versionName: String,
        filename: String,
        path: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ companyName: 'text', position: 'text' });

// Track status changes automatically
applicationSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUS_VALUES = STATUS_VALUES;
