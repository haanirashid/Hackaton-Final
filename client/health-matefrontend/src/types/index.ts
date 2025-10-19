export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  languagePreference: 'en' | 'ur';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  languagePreference?: 'en' | 'ur';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  info: {
    message: string;
    success: boolean;
    errors?: any[];
  };
  status: number;
}

export interface MedicalReport {
  _id: string;
  user: string;
  fileName: string;
  originalName: string;
  fileType: 'lab-report' | 'prescription' | 'x-ray' | 'ultrasound' | 'mri-scan' | 'ct-scan' | 'other';
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  reportDate: string;
  hospitalName?: string;
  doctorName?: string;
  tags: string[];
  status: 'UPLOADED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  isProcessed: boolean;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  insight?: AiInsight;
  createdAt: string;
  updatedAt: string;
}

export interface AiInsight {
  _id: string;
  medicalFile: string;
  user: string;
  summary: {
    english: string;
    urdu: string;
  };
  abnormalValues: AbnormalValue[];
  doctorQuestions: string[];
  dietaryRecommendations: {
    foodsToEat: string[];
    foodsToAvoid: string[];
  };
  homeRemedies: HomeRemedy[];
  keyFindings: string[];
  confidenceScore: number;
  disclaimer: string;
  createdAt: string;
  updatedAt: string;
}

export interface AbnormalValue {
  parameter: string;
  value: string;
  normalRange: string;
  significance: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface HomeRemedy {
  title: string;
  description: string;
}