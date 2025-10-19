const { validationResult } = require('express-validator');
const MedicalFile = require('../models/MedicalFile');
const AiInsight = require('../models/AiInsight');
const cloudinaryService = require('../utils/cloudinaryService');
const { getGeminiModel } = require('../config/gemini');

class GeminiService {
  constructor() {
    this.model = null;
  }

  async initializeModel() {
    try {
      this.model = getGeminiModel();
      console.log('✅ Gemini AI Service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Gemini AI:', error.message);
      throw error;
    }
  }

  async analyzeMedicalReport(fileBuffer, mimeType, userLanguage = 'en') {
    try {
      if (!this.model) {
        await this.initializeModel();
      }

      const base64Data = fileBuffer.toString('base64');
      
      const prompt = `
        You are HealthMate AI, a medical report analysis assistant. Analyze this medical report and provide a comprehensive analysis in both English and Roman Urdu.

        IMPORTANT: Return valid JSON only with these fields:
        - ENGLISH_SUMMARY: Clear summary in English (3-4 paragraphs)
        - URDU_SUMMARY: Same summary in Roman Urdu
        - ABNORMAL_VALUES: Array of {parameter, value, normalRange, significance, urgency}
        - KEY_FINDINGS: Array of 5-7 important findings
        - DOCTOR_QUESTIONS: Array of 3-5 questions for doctor
        - DIETARY_RECOMMENDATIONS: {foodsToEat: [], foodsToAvoid: []}
        - HOME_REMEDIES: Array of {title, description}
        - CONFIDENCE_SCORE: Number between 0-1

        Be accurate, clear, and emphasize consulting healthcare professionals.
      `;

      let filePart;
      
      if (mimeType.startsWith('image/')) {
        filePart = {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        };
      } else if (mimeType === 'application/pdf') {
        filePart = {
          inlineData: {
            data: base64Data,
            mimeType: 'application/pdf'
          }
        };
      } else {
        throw new Error('Unsupported file type');
      }

      console.log('🤖 Sending to Gemini AI...');
      const result = await this.model.generateContent([
        { text: prompt },
        filePart
      ]);

      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid AI response format');
      }

      const analysis = JSON.parse(jsonMatch[0]);
      console.log('✅ Gemini analysis completed');
      return analysis;
    } catch (error) {
      console.error('❌ Gemini analysis error:', error.message);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }
}

const geminiService = new GeminiService();

// @desc    Upload medical file
// @route   POST /api/medical-files/upload
// @access  Private
exports.uploadFile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const { fileType, reportDate, hospitalName, doctorName, tags } = req.body;

    // Upload file to Cloudinary
    const uploadResult = await cloudinaryService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      `healthmate/users/${req.user.id}`
    );

    // Create medical file record with initial status
    const medicalFile = await MedicalFile.create({
      user: req.user.id,
      fileName: uploadResult.public_id,
      originalName: req.file.originalname,
      fileType,
      fileUrl: uploadResult.secure_url,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      reportDate,
      hospitalName,
      doctorName,
      tags: tags ? JSON.parse(tags) : [],
      status: 'UPLOADED', // Add initial status
      processingStatus: 'pending'
    });

    // Process file with AI (async - don't wait for completion)
    processFileWithAI(medicalFile._id, req.file.buffer, req.file.mimetype, req.user.languagePreference);

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully. AI analysis in progress.',
      data: medicalFile
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Async function to process file with AI - FIXED VERSION
async function processFileWithAI(medicalFileId, fileBuffer, mimeType, userLanguage) {
  try {
    console.log(`🔄 Starting AI processing for file: ${medicalFileId}`);
    
    // Update file status to processing
    await MedicalFile.findByIdAndUpdate(medicalFileId, {
      processingStatus: 'processing',
      status: 'PROCESSING'
    });

    // Get AI analysis
    const analysis = await geminiService.analyzeMedicalReport(fileBuffer, mimeType, userLanguage);

    // Create AI insight record
    const aiInsight = await AiInsight.create({
      medicalFile: medicalFileId,
      user: (await MedicalFile.findById(medicalFileId)).user,
      summary: {
        english: analysis.ENGLISH_SUMMARY || analysis.summary?.english || 'Analysis completed',
        urdu: analysis.URDU_SUMMARY || analysis.summary?.urdu || 'Tajzia mukammal hogaya'
      },
      abnormalValues: analysis.ABNORMAL_VALUES || [],
      doctorQuestions: analysis.DOCTOR_QUESTIONS || [],
      dietaryRecommendations: analysis.DIETARY_RECOMMENDATIONS || { foodsToEat: [], foodsToAvoid: [] },
      homeRemedies: analysis.HOME_REMEDIES || [],
      keyFindings: analysis.KEY_FINDINGS || [],
      confidenceScore: analysis.CONFIDENCE_SCORE || 0.8
    });

    // Update file status to completed and link AI insight
    await MedicalFile.findByIdAndUpdate(medicalFileId, {
      isProcessed: true,
      processingStatus: 'completed',
      status: 'COMPLETED',
      aiInsight: aiInsight._id // CRITICAL: Link the AI insight
    });

    console.log(`✅ AI analysis completed for file: ${medicalFileId}`);
  } catch (error) {
    console.error('❌ AI processing error:', error);
    
    // Update file status to failed
    await MedicalFile.findByIdAndUpdate(medicalFileId, {
      processingStatus: 'failed',
      status: 'FAILED'
    });
  }
}

// @desc    Get all medical files for user
// @route   GET /api/medical-files
// @access  Private
exports.getUserFiles = async (req, res) => {
  try {
    const { page = 1, limit = 10, fileType, sortBy = 'reportDate', sortOrder = 'desc' } = req.query;

    const filter = { user: req.user.id };
    if (fileType) {
      filter.fileType = fileType;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const files = await MedicalFile.find(filter)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('aiInsight'); // This will work now

    const total = await MedicalFile.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: files,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        results: files.length,
        totalResults: total
      }
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching medical files'
    });
  }
};

// @desc    Get single medical file with AI insights
// @route   GET /api/medical-files/:id
// @access  Private
exports.getFile = async (req, res) => {
  try {
    const file = await MedicalFile.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('aiInsight'); // This will work now

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Medical file not found'
      });
    }

    res.status(200).json({
      success: true,
      data: file
    });
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching medical file'
    });
  }
};

// @desc    Delete medical file
// @route   DELETE /api/medical-files/:id
// @access  Private
exports.deleteFile = async (req, res) => {
  try {
    const file = await MedicalFile.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Medical file not found'
      });
    }

    // Delete from Cloudinary
    await cloudinaryService.deleteFile(file.fileName);

    // Delete AI insights
    await AiInsight.deleteOne({ medicalFile: file._id });

    // Delete medical file
    await MedicalFile.findByIdAndDelete(file._id);

    res.status(200).json({
      success: true,
      message: 'Medical file deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting medical file'
    });
  }
};

// @desc    Get user's medical timeline
// @route   GET /api/medical-files/timeline
// @access  Private
exports.getTimeline = async (req, res) => {
  try {
    const { months = 12 } = req.query;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const files = await MedicalFile.find({
      user: req.user.id,
      reportDate: { $gte: startDate }
    })
    .populate('aiInsight') // Add populate here too
    .sort({ reportDate: -1 });

    // Group by month for timeline view
    const timeline = files.reduce((acc, file) => {
      const monthYear = file.reportDate.toISOString().substring(0, 7); // YYYY-MM
      if (!acc[monthYear]) {
        acc[monthYear] = [];
      }
      acc[monthYear].push(file);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: timeline
    });
  } catch (error) {
    console.error('Get timeline error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching medical timeline'
    });
  }
};