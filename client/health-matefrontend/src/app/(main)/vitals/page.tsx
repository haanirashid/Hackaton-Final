// src/app/(main)/vitals/page.tsx
'use client';

import { Card } from '@/components/ui/Card';
import { VitalsForm } from '@/components/features/VitalsForm';
import { useFetch } from '@/hooks/useApi';
import { VitalsEntry } from '@/types';
import { format } from 'date-fns';
import { Heart, Loader2 } from 'lucide-react';

export default function VitalsPage() {
    // Fetch all vitals data to display the history
    const { data: vitals, isLoading, mutate } = useFetch<VitalsEntry[]>('/vitals');
    
    // Reverse sort by date for display
    const sortedVitals = vitals?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) || [];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Vitals Form Column (Left/Main) */}
            <div className="lg:col-span-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    <Heart className="w-6 h-6 inline mr-2 text-primary" /> Add New Vitals Entry
                </h2>
                <Card className="shadow-2xl">
                    <VitalsForm onSuccess={() => mutate()} />
                </Card>
            </div>

            {/* Vitals History Column (Right/Sidebar) */}
            <div className="lg:col-span-2 space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Vitals History ({sortedVitals.length})</h2>
                {isLoading ? (
                    <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                ) : sortedVitals.length === 0 ? (
                    <Card className="p-8 text-center text-gray-500">No manual vitals entries found. Add one now!</Card>
                ) : (
                    <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
                        {sortedVitals.map((entry) => (
                            <Card key={entry._id} className="p-4 border-l-4 border-primary shadow-lg">
                                <p className="text-sm font-semibold text-primary mb-2">
                                    {format(new Date(entry.date), 'EEEE, MMM dd, yyyy')}
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm font-medium">
                                    <div className='flex flex-col'>
                                        <span className='text-gray-500'>BP</span>
                                        <span className='text-gray-900'>{entry.bpSystolic}/{entry.bpDiastolic} mmHg</span>
                                    </div>
                                    <div className='flex flex-col'>
                                        <span className='text-gray-500'>Sugar</span>
                                        <span className='text-gray-900'>{entry.sugar} mg/dL</span>
                                    </div>
                                    <div className='flex flex-col'>
                                        <span className='text-gray-500'>Weight</span>
                                        <span className='text-gray-900'>{entry.weight} kg</span>
                                    </div>
                                </div>
                                {entry.notes && (
                                    <p className="text-xs text-gray-600 mt-3 italic border-t pt-2">
                                        Notes: {entry.notes}
                                    </p>
                                )}
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}