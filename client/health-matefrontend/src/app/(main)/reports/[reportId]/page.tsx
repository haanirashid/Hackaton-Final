'use client';

import { ReportViewer } from '@/components/features/ReportViewer';
import { useFetch } from '@/hooks/useApi';
import { MedicalReport } from '@/types';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useEffect } from 'react';

interface ViewReportPageProps {
  params: { reportId: string };
}

export default function ViewReportPage({ params }: ViewReportPageProps) {
  const { reportId } = params;

  // Fetch the single report data
  const { data: report, error, isLoading, mutate } = useFetch<MedicalReport>(`/medical-files/${reportId}`);

  // Auto-refresh if report is still processing
  useEffect(() => {
    if (report && (report.status === 'UPLOADED' || report.status === 'PROCESSING')) {
      const interval = setInterval(() => {
        mutate();
      }, 5000); // Check every 5 seconds

      return () => clearInterval(interval);
    }
  }, [report, mutate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-primary text-lg">Loading Report Details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-8 bg-red-50 border border-red-200 rounded-xl max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto text-red-600 mb-4" />
          <h2 className="text-2xl font-bold text-red-800 mb-2">Error Loading Report</h2>
          <p className="text-red-600 mb-6">{error.message || 'Failed to load report'}</p>
          <div className="space-x-4">
            <Button onClick={() => mutate()} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            <Link href="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Report Not Found</h2>
          <p className="text-gray-600 mb-6">The requested report could not be found.</p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isProcessing = report.status === 'UPLOADED' || report.status === 'PROCESSING';

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Link href="/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          {isProcessing && (
            <Button onClick={() => mutate()} variant="outline" className="text-sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Check Status
            </Button>
          )}
        </div>
        
        <ReportViewer 
          reportUrl={report.fileUrl} 
          insight={report.insight} 
          status={report.status}
          reportDate={report.reportDate}
        />
      </div>
    </div>
  );
}