const mongoose = require('mongoose');

const medicalFileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true,
    enum: ['lab-report', 'prescription', 'x-ray', 'ultrasound', 'mri-scan', 'ct-scan', 'other']
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  reportDate: {
    type: Date,
    required: true
  },
  hospitalName: {
    type: String,
    trim: true
  },
  doctorName: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  isProcessed: {
    type: Boolean,
    default: false
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  aiInsight: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AiInsight'
  }
}, {
  timestamps: true
});

// Index for better query performance
medicalFileSchema.index({ user: 1, reportDate: -1 });
medicalFileSchema.index({ user: 1, fileType: 1 });

module.exports = mongoose.model('MedicalFile', medicalFileSchema);