# HealthMate Backend

AI-powered personal health companion backend built with Node.js, Express, and MongoDB. Provides medical report analysis using Google Gemini AI with bilingual support (English + Roman Urdu).

## Features

- 🔐 JWT Authentication & Authorization
- 📁 Medical File Upload & Management
- 🤖 AI-Powered Report Analysis (Gemini AI)
- 🌐 Bilingual Support (English + Roman Urdu)
- 📊 Vital Tracking & Statistics
- 🏥 Medical Timeline
- ☁️ Cloud Storage (Cloudinary)
- 🔒 Security & Privacy Focused

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **AI**: Google Gemini 1.5 Flash
- **Storage**: Cloudinary
- **Authentication**: JWT
- **Security**: Helmet, CORS, Rate Limiting

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthmate
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
CLIENT_URL=http://localhost:3000