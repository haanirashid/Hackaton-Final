const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema({
  medicalFile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MedicalFile',
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  summary: {
    english: {
      type: String,
      required: true
    },
    urdu: {
      type: String,
      required: true
    }
  },
  abnormalValues: [{
    parameter: String,
    value: String,
    normalRange: String,
    significance: String,
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low'
    }
  }],
  doctorQuestions: [{
    type: String
  }],
  dietaryRecommendations: {
    foodsToEat: [String],
    foodsToAvoid: [String]
  },
  homeRemedies: [{
    title: String,
    description: String
  }],
  keyFindings: [{
    type: String
  }],
  confidenceScore: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.8
  },
  disclaimer: {
    type: String,
    default: 'This AI analysis is for educational purposes only. Always consult with a qualified healthcare professional for medical advice and treatment.'
  }
}, {
  timestamps: true
});

// Index for better query performance
aiInsightSchema.index({ user: 1, createdAt: -1 });
aiInsightSchema.index({ medicalFile: 1 });

module.exports = mongoose.model('AiInsight', aiInsightSchema);