const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['blood-pressure', 'blood-sugar', 'weight', 'heart-rate', 'temperature', 'oxygen-saturation', 'cholesterol', 'other']
  },
  value: {
    systolic: {
      type: Number,
      required: function() { return this.type === 'blood-pressure'; }
    },
    diastolic: {
      type: Number,
      required: function() { return this.type === 'blood-pressure'; }
    },
    reading: {
      type: Number,
      required: function() { 
        return ['blood-sugar', 'weight', 'heart-rate', 'temperature', 'oxygen-saturation', 'cholesterol'].includes(this.type); 
      }
    },
    unit: {
      type: String,
      required: true
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  measuredAt: {
    type: Date,
    required: true,
    default: Date.now
  },
  isFasting: {
    type: Boolean,
    default: null
  },
  condition: {
    type: String,
    enum: ['before-meal', 'after-meal', 'fasting', 'random', 'resting', 'active', null],
    default: null
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
vitalSchema.index({ user: 1, type: 1, measuredAt: -1 });
vitalSchema.index({ user: 1, measuredAt: -1 });

// Virtual for formatted blood pressure
vitalSchema.virtual('bloodPressureFormatted').get(function() {
  if (this.type === 'blood-pressure' && this.value.systolic && this.value.diastolic) {
    return `${this.value.systolic}/${this.value.diastolic} ${this.value.unit}`;
  }
  return null;
});

module.exports = mongoose.model('Vital', vitalSchema);