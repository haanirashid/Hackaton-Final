'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { mutator } from '@/lib/api'; 
import { useRouter } from 'next/navigation';
import { User, LoginCredentials, RegisterCredentials } from '@/types'; // ← Remove AuthResponse

interface AuthFormProps {
  type: 'login' | 'register';
}

export function AuthForm({ type }: AuthFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    gender: 'prefer-not-to-say' as const,
    languagePreference: 'en' as const
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  const isLogin = type === 'login';
  const endpoint = isLogin ? '/auth/login' : '/auth/register';
  const formTitle = isLogin ? 'Login to HealthMate' : 'Create an Account';
  const buttonText = isLogin ? 'Sign In' : 'Sign Up';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      console.log('🚀 Form submission started...');
      
      // Prepare payload based on form type
      let payload: LoginCredentials | RegisterCredentials;
      
      if (isLogin) {
        payload = {
          email: formData.email,
          password: formData.password
        };
      } else {
        payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone || undefined,
          gender: formData.gender,
          languagePreference: formData.languagePreference
        };
      }

      console.log('📤 Sending request to:', endpoint, payload);

      // FIX: Use authMutator instead of mutator
      const response = await mutator(endpoint, payload, 'POST');
      
      console.log('✅ API Response:', response);
      
      if (response.token && response.user) {
        console.log('🔐 Calling login function...');
        // On success, call the AuthContext login function
        login(response.token, response.user);
        console.log('🎉 Login function completed - should redirect now');
      } else {
        console.error('❌ Invalid response structure:', response);
        throw new Error('Invalid response from server');
      }
    } catch (err: any) {
      console.error('💥 Auth error:', err);
      
      // Handle different error formats from backend
      if (err.info?.errors) {
        const firstError = err.info.errors[0];
        setError(firstError.msg || 'Validation failed');
      } else if (err.info?.message) {
        setError(err.info.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-8 shadow-2xl">
      <div className="flex justify-center mb-6">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
          🏥
        </div>
        <h1 className="text-3xl font-extrabold text-primary ml-2">HealthMate</h1>
      </div>
      
      <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">{formTitle}</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-sm text-center text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        {!isLogin && (
          <div className="space-y-4">
            <Input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
            
            <Input
              type="tel"
              name="phone"
              placeholder="Phone Number (optional)"
              value={formData.phone}
              onChange={handleChange}
              disabled={isLoading}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="prefer-not-to-say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Language
                </label>
                <select
                  name="languagePreference"
                  value={formData.languagePreference}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="en">English</option>
                  <option value="ur">Urdu</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <Input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={isLoading}
        />
        
        <Input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          disabled={isLoading}
          minLength={6}
        />
        
        <Button 
          type="submit" 
          className="w-full" 
          size="lg" 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              {isLogin ? 'Signing In...' : 'Creating Account...'}
            </>
          ) : (
            buttonText
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <Link 
          href={isLogin ? "/register" : "/login"} 
          className="ml-1 font-semibold text-primary hover:text-primary-dark transition-colors"
        >
          {isLogin ? "Sign Up" : "Sign In"}
        </Link>
      </p>
    </Card>
  );
}