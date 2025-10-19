'use client';

import { useState } from 'react';
import { AiInsight, MedicalReport } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, CheckCircle, Clock, FileText, Download } from 'lucide-react';

interface ReportViewerProps {
  reportUrl: string;
  insight?: AiInsight;
  status: MedicalReport['status'];
  reportDate: string;
}

export function ReportViewer({ reportUrl, insight, status, reportDate }: ReportViewerProps) {
  const [activeTab, setActiveTab] = useState<'report' | 'summary' | 'analysis'>('report');
  const [language, setLanguage] = useState<'english' | 'urdu'>('english');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'PROCESSING':
      case 'UPLOADED':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'FAILED':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Analysis Complete';
      case 'PROCESSING':
        return 'Processing Report';
      case 'UPLOADED':
        return 'Uploaded - Processing Soon';
      case 'FAILED':
        return 'Analysis Failed';
      default:
        return status;
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = reportUrl;
    link.download = 'medical-report.pdf';
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Medical Report</h1>
            <p className="text-gray-600 mt-1">
              Report Date: {new Date(reportDate).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {getStatusIcon(status)}
              <span className="text-sm font-medium">{getStatusText(status)}</span>
            </div>
            <Button onClick={handleDownload} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('report')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'report'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Original Report
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'summary'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            AI Summary
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'analysis'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Detailed Analysis
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {activeTab === 'report' && (
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Original Report</h3>
              <Button onClick={handleDownload} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
            <div className="border rounded-lg bg-gray-50 min-h-[300px] flex items-center justify-center">
              <iframe
                src={reportUrl}
                className="w-full h-[600px] border-0"
                title="Medical Report"
              />
            </div>
          </Card>
        )}

        {activeTab === 'summary' && (
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">AI Summary</h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => setLanguage('english')}
                  variant={language === 'english' ? 'default' : 'outline'}
                  size="sm"
                >
                  English
                </Button>
                <Button
                  onClick={() => setLanguage('urdu')}
                  variant={language === 'urdu' ? 'default' : 'outline'}
                  size="sm"
                >
                  Urdu
                </Button>
              </div>
            </div>

            {status === 'PROCESSING' || status === 'UPLOADED' ? (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Report is being analyzed
                </h4>
                <p className="text-gray-600">
                  Our AI is currently analyzing your medical report. This may take a few minutes.
                </p>
              </div>
            ) : status === 'FAILED' ? (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Analysis Failed
                </h4>
                <p className="text-gray-600">
                  We encountered an error while analyzing your report. Please try uploading again.
                </p>
              </div>
            ) : insight ? (
              <div className="prose max-w-none">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> This AI analysis is for educational purposes only. 
                    Always consult with a qualified healthcare professional for medical advice and treatment.
                  </p>
                </div>
                
                <h4 className="text-lg font-semibold mb-4">Summary</h4>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <p className="text-gray-700 leading-relaxed">
                    {language === 'english' ? insight.summary.english : insight.summary.urdu}
                  </p>
                </div>

                {insight.keyFindings && insight.keyFindings.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-3">Key Findings</h4>
                    <ul className="list-disc list-inside space-y-2 text-gray-700">
                      {insight.keyFindings.map((finding, index) => (
                        <li key={index}>{finding}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                No analysis available for this report.
              </div>
            )}
          </Card>
        )}

        {activeTab === 'analysis' && insight && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Detailed Analysis</h3>
            
            {insight.abnormalValues && insight.abnormalValues.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Abnormal Values</h4>
                <div className="space-y-3">
                  {insight.abnormalValues.map((value, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="font-medium text-gray-900">{value.parameter}</h5>
                          <p className="text-sm text-gray-600">Value: {value.value}</p>
                          <p className="text-sm text-gray-600">Normal Range: {value.normalRange}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          value.urgency === 'high' 
                            ? 'bg-red-100 text-red-800'
                            : value.urgency === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {value.urgency} priority
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-2">{value.significance}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {insight.doctorQuestions && insight.doctorQuestions.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Questions for Your Doctor</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  {insight.doctorQuestions.map((question, index) => (
                    <li key={index}>{question}</li>
                  ))}
                </ul>
              </div>
            )}

            {insight.dietaryRecommendations && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Dietary Recommendations</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-green-700 mb-2">Foods to Include</h5>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {insight.dietaryRecommendations.foodsToEat.map((food, index) => (
                        <li key={index}>{food}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-red-700 mb-2">Foods to Avoid</h5>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {insight.dietaryRecommendations.foodsToAvoid.map((food, index) => (
                        <li key={index}>{food}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {insight.homeRemedies && insight.homeRemedies.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Home Remedies</h4>
                <div className="space-y-3">
                  {insight.homeRemedies.map((remedy, index) => (
                    <div key={index} className="border-l-4 border-green-500 bg-green-50 p-4">
                      <h5 className="font-medium text-gray-900">{remedy.title}</h5>
                      <p className="text-sm text-gray-700 mt-1">{remedy.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}