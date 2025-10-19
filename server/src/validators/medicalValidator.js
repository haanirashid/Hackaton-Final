const { body } = require('express-validator');

const uploadFileValidator = [
  body('fileType')
    .isIn(['lab-report', 'prescription', 'x-ray', 'ultrasound', 'mri-scan', 'ct-scan', 'other'])
    .withMessage('Please select a valid file type'),
  
  body('reportDate')
    .isISO8601()
    .withMessage('Please enter a valid report date'),
  
  body('hospitalName')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Hospital name cannot exceed 200 characters'),
  
  body('doctorName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Doctor name cannot exceed 100 characters')
];

const vitalValidator = [
  body('type')
    .isIn(['blood-pressure', 'blood-sugar', 'weight', 'heart-rate', 'temperature', 'oxygen-saturation', 'cholesterol', 'other'])
    .withMessage('Please select a valid vital type'),
  
  body('measuredAt')
    .isISO8601()
    .withMessage('Please enter a valid measurement date/time'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  
  body('isFasting')
    .optional()
    .isBoolean()
    .withMessage('Fasting status must be a boolean'),
  
  body('condition')
    .optional()
    .isIn(['before-meal', 'after-meal', 'fasting', 'random', 'resting', 'active', null])
    .withMessage('Please select a valid condition')
];

// Blood pressure specific validation
const bloodPressureValidator = [
  body('value.systolic')
    .isInt({ min: 50, max: 250 })
    .withMessage('Systolic pressure must be between 50 and 250'),
  
  body('value.diastolic')
    .isInt({ min: 30, max: 150 })
    .withMessage('Diastolic pressure must be between 30 and 150'),
  
  body('value.unit')
    .equals('mmHg')
    .withMessage('Blood pressure unit must be mmHg')
];

// Blood sugar specific validation
const bloodSugarValidator = [
  body('value.reading')
    .isFloat({ min: 20, max: 600 })
    .withMessage('Blood sugar reading must be between 20 and 600'),
  
  body('value.unit')
    .isIn(['mg/dL', 'mmol/L'])
    .withMessage('Blood sugar unit must be mg/dL or mmol/L')
];

module.exports = {
  uploadFileValidator,
  vitalValidator,
  bloodPressureValidator,
  bloodSugarValidator
};