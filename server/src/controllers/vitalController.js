const { validationResult } = require('express-validator');
const Vital = require('../models/Vital');

// @desc    Add manual vital reading
// @route   POST /api/vitals
// @access  Private
exports.addVital = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { type, value, measuredAt, notes, isFasting, condition } = req.body;

    // Validate value based on type
    const validationError = validateVitalValue(type, value);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const vital = await Vital.create({
      user: req.user.id,
      type,
      value,
      measuredAt,
      notes,
      isFasting,
      condition
    });

    res.status(201).json({
      success: true,
      message: 'Vital reading added successfully',
      data: vital
    });
  } catch (error) {
    console.error('Add vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding vital reading',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Helper function to validate vital values
function validateVitalValue(type, value) {
  switch (type) {
    case 'blood-pressure':
      if (!value.systolic || !value.diastolic || !value.unit) {
        return 'Blood pressure requires systolic, diastolic, and unit values';
      }
      if (value.unit !== 'mmHg') {
        return 'Blood pressure unit must be mmHg';
      }
      break;
    
    case 'blood-sugar':
      if (!value.reading || !value.unit) {
        return 'Blood sugar requires reading and unit values';
      }
      if (!['mg/dL', 'mmol/L'].includes(value.unit)) {
        return 'Blood sugar unit must be mg/dL or mmol/L';
      }
      break;
    
    case 'weight':
      if (!value.reading || !value.unit) {
        return 'Weight requires reading and unit values';
      }
      if (!['kg', 'lbs'].includes(value.unit)) {
        return 'Weight unit must be kg or lbs';
      }
      break;
    
    case 'heart-rate':
      if (!value.reading || !value.unit) {
        return 'Heart rate requires reading and unit values';
      }
      if (value.unit !== 'bpm') {
        return 'Heart rate unit must be bpm';
      }
      break;
    
    default:
      if (!value.reading || !value.unit) {
        return 'Vital requires reading and unit values';
      }
  }
  return null;
}

// @desc    Get all vitals for user
// @route   GET /api/vitals
// @access  Private
exports.getUserVitals = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      type, 
      startDate, 
      endDate,
      sortBy = 'measuredAt',
      sortOrder = 'desc'
    } = req.query;

    const filter = { user: req.user.id };
    
    if (type) {
      filter.type = type;
    }
    
    if (startDate || endDate) {
      filter.measuredAt = {};
      if (startDate) filter.measuredAt.$gte = new Date(startDate);
      if (endDate) filter.measuredAt.$lte = new Date(endDate);
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const vitals = await Vital.find(filter)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Vital.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: vitals,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        results: vitals.length,
        totalResults: total
      }
    });
  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vital readings'
    });
  }
};

// @desc    Get vital statistics
// @route   GET /api/vitals/stats
// @access  Private
exports.getVitalStats = async (req, res) => {
  try {
    const { type, days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const filter = { 
      user: req.user.id,
      measuredAt: { $gte: startDate }
    };
    
    if (type) {
      filter.type = type;
    }

    const vitals = await Vital.find(filter).sort({ measuredAt: 1 });

    // Calculate statistics
    const stats = calculateVitalStats(vitals, type);

    res.status(200).json({
      success: true,
      data: {
        stats,
        readings: vitals.slice(-50) // Last 50 readings for chart
      }
    });
  } catch (error) {
    console.error('Get vital stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vital statistics'
    });
  }
};

// Helper function to calculate vital statistics
function calculateVitalStats(vitals, type) {
  if (vitals.length === 0) {
    return {
      count: 0,
      average: null,
      min: null,
      max: null,
      trend: 'stable'
    };
  }

  let values = [];

  if (type === 'blood-pressure') {
    values = vitals.map(v => ({
      systolic: v.value.systolic,
      diastolic: v.value.diastolic
    }));
    
    const systolicValues = values.map(v => v.systolic);
    const diastolicValues = values.map(v => v.diastolic);

    return {
      count: vitals.length,
      systolic: {
        average: Math.round(systolicValues.reduce((a, b) => a + b, 0) / systolicValues.length),
        min: Math.min(...systolicValues),
        max: Math.max(...systolicValues)
      },
      diastolic: {
        average: Math.round(diastolicValues.reduce((a, b) => a + b, 0) / diastolicValues.length),
        min: Math.min(...diastolicValues),
        max: Math.max(...diastolicValues)
      },
      trend: calculateTrend(vitals, type)
    };
  } else {
    values = vitals.map(v => v.value.reading);
    
    return {
      count: vitals.length,
      average: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100,
      min: Math.min(...values),
      max: Math.max(...values),
      unit: vitals[0].value.unit,
      trend: calculateTrend(vitals, type)
    };
  }
}

// Helper function to calculate trend
function calculateTrend(vitals, type) {
  if (vitals.length < 2) return 'stable';
  
  const recent = vitals.slice(-3); // Last 3 readings
  const older = vitals.slice(-6, -3); // Previous 3 readings
  
  if (recent.length < 2 || older.length < 2) return 'stable';

  let recentAvg, olderAvg;

  if (type === 'blood-pressure') {
    recentAvg = recent.reduce((sum, v) => sum + v.value.systolic, 0) / recent.length;
    olderAvg = older.reduce((sum, v) => sum + v.value.systolic, 0) / older.length;
  } else {
    recentAvg = recent.reduce((sum, v) => sum + v.value.reading, 0) / recent.length;
    olderAvg = older.reduce((sum, v) => sum + v.value.reading, 0) / older.length;
  }

  const change = ((recentAvg - olderAvg) / olderAvg) * 100;

  if (change > 5) return 'increasing';
  if (change < -5) return 'decreasing';
  return 'stable';
}

// @desc    Update vital reading
// @route   PUT /api/vitals/:id
// @access  Private
exports.updateVital = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const vital = await Vital.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!vital) {
      return res.status(404).json({
        success: false,
        message: 'Vital reading not found'
      });
    }

    const { value, measuredAt, notes, isFasting, condition } = req.body;

    // Validate value if provided
    if (value) {
      const validationError = validateVitalValue(vital.type, value);
      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError
        });
      }
      vital.value = value;
    }

    if (measuredAt) vital.measuredAt = measuredAt;
    if (notes !== undefined) vital.notes = notes;
    if (isFasting !== undefined) vital.isFasting = isFasting;
    if (condition !== undefined) vital.condition = condition;

    await vital.save();

    res.status(200).json({
      success: true,
      message: 'Vital reading updated successfully',
      data: vital
    });
  } catch (error) {
    console.error('Update vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating vital reading'
    });
  }
};

// @desc    Delete vital reading
// @route   DELETE /api/vitals/:id
// @access  Private
exports.deleteVital = async (req, res) => {
  try {
    const vital = await Vital.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!vital) {
      return res.status(404).json({
        success: false,
        message: 'Vital reading not found'
      });
    }

    await Vital.findByIdAndDelete(vital._id);

    res.status(200).json({
      success: true,
      message: 'Vital reading deleted successfully'
    });
  } catch (error) {
    console.error('Delete vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting vital reading'
    });
  }
};