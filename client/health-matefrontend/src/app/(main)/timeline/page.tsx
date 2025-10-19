// src/app/(main)/timeline/page.tsx
'use client';

import { useFetch } from '@/hooks/useApi';
import { MedicalReport, VitalsEntry } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';
import { Clock, FileText, Heart, Loader2, Zap } from 'lucide-react';
import Link from 'next/link';

// Helper to combine and sort all entries into a single chronological timeline
const getTimeline = (reports: MedicalReport[] | undefined, vitals: VitalsEntry[] | undefined) => {
    const timeline: { date: Date, type: 'report' | 'vitals', data: MedicalReport | VitalsEntry }[] = [];

    if (reports) {
        reports.forEach(report => {
            timeline.push({ date: new Date(report.reportDate), type: 'report', data: report });
        });
    }

    if (vitals) {
        vitals.forEach(vital => {
            timeline.push({ date: new Date(vital.date), type: 'vitals', data: vital });
        });
    }

    // Sort descending (newest first)
    return timeline.sort((a, b) => b.date.getTime() - a.date.getTime());
};

export default function TimelinePage() {
    const { data: reports, isLoading: reportsLoading } = useFetch<MedicalReport[]>('/reports');
    const { data: vitals, isLoading: vitalsLoading } = useFetch<VitalsEntry[]>('/vitals');

    const isLoading = reportsLoading || vitalsLoading;
    const timeline = getTimeline(reports, vitals);

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-3xl font-bold text-gray-900 text-center">
                <Clock className="w-7 h-7 inline mr-2 text-primary" /> Your Health Timeline
            </h2>
            
            {isLoading ? (
                <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : timeline.length === 0 ? (
                <Card className="p-8 text-center text-gray-500">
                    Your timeline is empty. Upload a report or add manual vitals to start tracking!
                </Card>
            ) : (
                <div className="relative">
                    {/* Vertical Timeline Line */}
                    <div className="absolute left-4 top-0 bottom-0 w-1 bg-gray-200 hidden sm:block"></div>
                    
                    {timeline.map((item, index) => (
                        <div key={index} className="relative mb-8 pl-10 sm:pl-12">
                            {/* Timeline Dot */}
                            <div className="absolute left-2 sm:left-3 top-2 w-5 h-5 rounded-full bg-white border-4 border-primary shadow-md"></div>

                            <Card className="ml-4 p-5 shadow-xl hover:shadow-primary/20 transition-shadow">
                                <span className="block text-xs font-semibold uppercase text-primary mb-2">
                                    {format(item.date, 'EEEE, MMMM dd, yyyy')}
                                </span>
                                
                                {item.type === 'report' ? (
                                    <ReportCard report={item.data as MedicalReport} />
                                ) : (
                                    <VitalsCard vital={item.data as VitalsEntry} />
                                )}
                            </Card>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Sub-component for Report in Timeline
const ReportCard = ({ report }: { report: MedicalReport }) => (
    <div className="space-y-2">
        <div className="flex items-center text-lg font-bold text-gray-800">
            <FileText className="w-5 h-5 mr-2 text-secondary" /> Medical Report: {report.fileName}
        </div>
        <p className={`text-sm font-semibold ${report.status === 'ANALYZED' ? 'text-success' : 'text-yellow-600'}`}>
            Status: {report.status}
        </p>
        <Link href={`/reports/${report._id}`} passHref>
            <Button size="sm" variant="link" className="pl-0">
                View AI Summary & Report →
            </Button>
        </Link>
    </div>
);

// Sub-component for Vitals in Timeline
const VitalsCard = ({ vital }: { vital: VitalsEntry }) => (
    <div className="space-y-2">
        <div className="flex items-center text-lg font-bold text-gray-800">
            <Heart className="w-5 h-5 mr-2 text-secondary" /> Manual Vitals Entry
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
            <p>BP: **{vital.bpSystolic}/{vital.bpDiastolic}**</p>
            <p>Sugar: **{vital.sugar}**</p>
            <p>Weight: **{vital.weight} kg**</p>
        </div>
        {vital.notes && (
            <p className="text-xs text-gray-600 italic">Notes: {vital.notes}</p>
        )}
    </div>
);