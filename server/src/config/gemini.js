const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getGeminiModel = () => {
  const modelOptions = [
    'gemini-1.5-flash-latest',  // Latest flash model
    'gemini-1.0-pro-latest',    // Latest pro model
    'gemini-pro',               // Stable pro model
    'models/gemini-1.5-flash',  // Full path if needed
  ];

  for (const modelName of modelOptions) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: modelName,
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 1,
          maxOutputTokens: 4096,
        },
      });
      console.log(`✅ Using Gemini model: ${modelName}`);
      return model;
    } catch (error) {
      console.log(`❌ Model ${modelName} not available: ${error.message}`);
      continue;
    }
  }
  
  throw new Error('No available Gemini models found. Please check your API key and model availability.');
};

// Test the model availability
const testModel = async () => {
  try {
    const model = getGeminiModel();
    // Simple test to verify the model works
    const result = await model.generateContent('Hello');
    console.log('✅ Gemini model test successful');
    return model;
  } catch (error) {
    console.error('❌ Gemini model test failed:', error.message);
    throw error;
  }
};

module.exports = { getGeminiModel, testModel };