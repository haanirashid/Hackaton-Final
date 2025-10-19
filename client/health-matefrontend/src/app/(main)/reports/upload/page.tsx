'use client';

import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CloudUpload, FileText, Loader2, UploadCloud, X } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { useFileUpload } from '@/hooks/useApi'; // Use the file upload hook
import { useRouter } from 'next/navigation';

export default function UploadReportPage() {
    const [file, setFile] = useState<File | null>(null);
    const [reportDate, setReportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [fileType, setFileType] = useState<string>('lab-report');
    const [hospitalName, setHospitalName] = useState<string>('');
    const [doctorName, setDoctorName] = useState<string>('');
    const [dragActive, setDragActive] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Use the file upload hook
    const { upload, isLoading, error: uploadError } = useFileUpload();

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const uploadedFile = e.dataTransfer.files[0];
            validateAndSetFile(uploadedFile);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const uploadedFile = e.target.files[0];
            validateAndSetFile(uploadedFile);
        }
    };

    const validateAndSetFile = (uploadedFile: File) => {
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
        if (!allowedTypes.includes(uploadedFile.type)) {
            setError("Please upload a PDF, JPEG, or PNG file only.");
            return;
        }

        // Validate file size (10MB limit)
        if (uploadedFile.size > 10 * 1024 * 1024) {
            setError("File size should not exceed 10MB.");
            return;
        }

        setFile(uploadedFile);
        setError(null);
    };

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file to upload.");
            return;
        }

        setError(null);

        try {
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('file', file);
            formData.append('fileType', fileType);
            formData.append('reportDate', reportDate);
            
            if (hospitalName) {
                formData.append('hospitalName', hospitalName);
            }
            
            if (doctorName) {
                formData.append('doctorName', doctorName);
            }

            console.log('Uploading file:', {
                name: file.name,
                type: file.type,
                size: file.size,
                fileType,
                reportDate
            });

            // Use the file upload hook with the correct endpoint
            const response = await upload('/medical-files/upload', formData);

            console.log('Upload successful:', response);

            // Redirect to the newly created report's view page
            if (response && response._id) {
                router.push(`/reports/${response._id}`);
            } else {
                throw new Error('Invalid response from server');
            }

        } catch (err: any) {
            console.error('Upload error:', err);
            setError(err.info?.message || 'File upload failed. Please try again.');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 p-4">
            <div className="text-center">
                <UploadCloud className="w-12 h-12 inline text-primary mb-4" />
                <h2 className="text-3xl font-bold text-gray-900">
                    Upload Medical Report
                </h2>
                <p className="text-gray-600 mt-2">
                    Upload your medical reports for AI-powered analysis
                </p>
            </div>

            <Card className="p-8 shadow-xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    )}

                    {uploadError && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-600">{uploadError.message}</p>
                        </div>
                    )}

                    {/* Report Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="fileType" className="block text-sm font-medium text-gray-700 mb-1">
                                Report Type *
                            </label>
                            <select
                                id="fileType"
                                value={fileType}
                                onChange={(e) => setFileType(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                                <option value="lab-report">Lab Report</option>
                                <option value="prescription">Prescription</option>
                                <option value="x-ray">X-Ray</option>
                                <option value="ultrasound">Ultrasound</option>
                                <option value="mri-scan">MRI Scan</option>
                                <option value="ct-scan">CT Scan</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="reportDate" className="block text-sm font-medium text-gray-700 mb-1">
                                Report Date *
                            </label>
                            <Input 
                                id="reportDate" 
                                type="date" 
                                value={reportDate} 
                                onChange={(e) => setReportDate(e.target.value)} 
                                required 
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="hospitalName" className="block text-sm font-medium text-gray-700 mb-1">
                                Hospital/Clinic Name
                            </label>
                            <Input 
                                id="hospitalName"
                                type="text" 
                                value={hospitalName} 
                                onChange={(e) => setHospitalName(e.target.value)}
                                placeholder="Optional"
                            />
                        </div>

                        <div>
                            <label htmlFor="doctorName" className="block text-sm font-medium text-gray-700 mb-1">
                                Doctor's Name
                            </label>
                            <Input 
                                id="doctorName"
                                type="text" 
                                value={doctorName} 
                                onChange={(e) => setDoctorName(e.target.value)}
                                placeholder="Optional"
                            />
                        </div>
                    </div>

                    {/* File Upload Area */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Medical Report File *
                        </label>
                        <div
                            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${
                                dragActive 
                                    ? 'border-primary bg-blue-50' 
                                    : 'border-gray-300 hover:border-gray-400'
                            }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input 
                                ref={fileInputRef}
                                id="file-upload"
                                type="file" 
                                className="sr-only" 
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                            />
                            <label htmlFor="file-upload" className="block cursor-pointer">
                                <CloudUpload className={`w-12 h-12 mx-auto mb-3 ${
                                    dragActive ? 'text-primary' : 'text-gray-400'
                                }`} />
                                <p className="text-sm font-medium text-gray-600">
                                    {file ? file.name : 'Click to upload or drag & drop'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    PDF, JPG, JPEG, PNG (Max 10MB)
                                </p>
                            </label>
                        </div>

                        {/* Selected File Preview */}
                        {file && (
                            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                                <div className="flex items-center">
                                    <FileText className="w-5 h-5 text-green-600 mr-2" />
                                    <div>
                                        <p className="text-sm font-medium text-green-800">{file.name}</p>
                                        <p className="text-xs text-green-600">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    <Button 
                        type="submit" 
                        className="w-full" 
                        size="lg" 
                        disabled={isLoading || !file}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> 
                                Uploading & Analyzing...
                            </>
                        ) : (
                            <>
                                <FileText className="w-5 h-5 mr-2" /> 
                                Start AI Analysis
                            </>
                        )}
                    </Button>
                </form>
            </Card>

            {/* Info Section */}
            <Card className="p-6 bg-blue-50 border-blue-200">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <FileText className="w-6 h-6 text-blue-600 mt-0.5" />
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-blue-800">What to expect after upload:</h3>
                        <ul className="mt-2 text-sm text-blue-700 space-y-1">
                            <li>• AI will analyze your report in seconds</li>
                            <li>• Get summaries in English and Roman Urdu</li>
                            <li>• Identify abnormal values automatically</li>
                            <li>• Receive doctor questions and recommendations</li>
                            <li>• View dietary suggestions and home remedies</li>
                        </ul>
                        <p className="text-xs text-blue-600 mt-3 italic">
                            **Gemini AI reads files directly - no manual data entry needed**
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}