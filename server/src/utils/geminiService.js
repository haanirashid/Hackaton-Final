const { getGeminiModel } = require('../config/gemini');

class GeminiService {
  constructor() {
    this.model = null;
    this.initializeModel();
  }

  async initializeModel() {
    try {
      this.model = getGeminiModel();
      console.log('🤖 Gemini AI Service initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Gemini AI Service:', error.message);
      throw error;
    }
  }

  async analyzeMedicalReport(fileBuffer, mimeType, userLanguage = 'en') {
    try {
      if (!this.model) {
        await this.initializeModel();
      }

      // Convert file to base64
      const base64Data = fileBuffer.toString('base64');
      
      const prompt = `
        You are HealthMate AI, a medical report analysis assistant. Analyze this medical report and provide a comprehensive analysis in both English and Roman Urdu.

        IMPORTANT INSTRUCTIONS:
        1. Provide ALL responses in a structured JSON format
        2. Be accurate, clear, and empathetic
        3. Highlight critical findings but avoid causing unnecessary panic
        4. Always emphasize consulting healthcare professionals

        Please analyze this medical report and provide:

        ENGLISH_SUMMARY: A clear, concise summary in simple English (3-4 paragraphs)
        URDU_SUMMARY: The same summary translated in Roman Urdu (3-4 paragraphs)
        ABNORMAL_VALUES: Array of abnormal parameters with:
          - parameter: Test parameter name
          - value: Actual value found
          - normalRange: Normal range for this parameter
          - significance: What this abnormal value might indicate
          - urgency: low/medium/high
        KEY_FINDINGS: Array of 5-7 most important findings
        DOCTOR_QUESTIONS: Array of 3-5 questions patient should ask their doctor
        DIETARY_RECOMMENDATIONS: 
          - foodsToEat: Array of recommended foods
          - foodsToAvoid: Array of foods to avoid
        HOME_REMEDIES: Array of simple home remedies with title and description
        CONFIDENCE_SCORE: Your confidence in this analysis (0-1)

        Format your response as valid JSON only.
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
        throw new Error('Unsupported file type. Please upload PDF or image files only.');
      }

      console.log('🤖 Sending request to Gemini AI...');
      
      const result = await this.model.generateContent([
        { text: prompt },
        filePart
      ]);

      const response = await result.response;
      const text = response.text();
      
      console.log('✅ Gemini AI response received');
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('❌ Invalid response format from AI:', text);
        throw new Error('Invalid response format from AI');
      }

      const analysis = JSON.parse(jsonMatch[0]);
      
      // Add disclaimer
      analysis.disclaimer = {
        english: "This AI analysis is for educational purposes only. Always consult with a qualified healthcare professional for medical advice and treatment.",
        urdu: "Yeh AI analysis sirf taleemi maqsad ke liye hai. Hamesha qualified doctor se mashwara karein."
      };

      console.log('✅ Gemini analysis completed successfully');
      return analysis;
    } catch (error) {
      console.error('❌ Gemini analysis error:', error);
      
      // Provide a fallback response if AI fails
      if (error.message.includes('404') || error.message.includes('model not found')) {
        throw new Error(`Gemini AI model not available: ${error.message}. Please check your API configuration.`);
      }
      
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  async generateHealthTips(userData, language = 'en') {
    try {
      if (!this.model) {
        await this.initializeModel();
      }

      const prompt = `
        Based on the user's health data, generate personalized health tips in ${language === 'ur' ? 'Roman Urdu' : 'English'}.
        
        User Data: ${JSON.stringify(userData)}
        
        Provide 5 practical, actionable health tips.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Health tips generation error:', error);
      throw new Error('Failed to generate health tips');
    }
  }
}

module.exports = new GeminiService();