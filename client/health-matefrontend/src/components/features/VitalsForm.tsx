'use client';

import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useMutation } from '@/hooks/useApi';
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface VitalsFormProps {
    onSuccess: () => void;
}

export function VitalsForm({ onSuccess }: VitalsFormProps) {
    // Fix: Use useMutation hook correctly
    const { mutate, isLoading, error: mutationError } = useMutation();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        // Prepare the payload according to your backend Vital model
        const payload = {
            type: 'blood-pressure', // Default type, you can make this dynamic if needed
            value: {
                systolic: parseInt(data.bpSystolic as string) || 0,
                diastolic: parseInt(data.bpDiastolic as string) || 0,
                unit: 'mmHg'
            },
            measuredAt: data.date as string || new Date().toISOString(),
            notes: data.notes as string,
            // Optional: Add blood sugar and weight as separate entries or combine them
            // For now, we'll focus on blood pressure as the primary type
        };

        // Additional payload for blood sugar if provided
        const sugarPayload = data.sugar ? {
            type: 'blood-sugar',
            value: {
                reading: parseInt(data.sugar as string) || 0,
                unit: 'mg/dL'
            },
            measuredAt: data.date as string || new Date().toISOString(),
            notes: data.notes as string,
            condition: 'fasting' // You can make this dynamic
        } : null;

        // Additional payload for weight if provided
        const weightPayload = data.weight ? {
            type: 'weight',
            value: {
                reading: parseFloat(data.weight as string) || 0,
                unit: 'kg'
            },
            measuredAt: data.date as string || new Date().toISOString(),
            notes: data.notes as string,
        } : null;

        try {
            // Submit blood pressure reading
            await mutate('/vitals', payload, 'POST');
            
            // Submit blood sugar reading if provided
            if (sugarPayload) {
                await mutate('/vitals', sugarPayload, 'POST');
            }
            
            // Submit weight reading if provided
            if (weightPayload) {
                await mutate('/vitals', weightPayload, 'POST');
            }
            
            onSuccess();
            e.currentTarget.reset();
        } catch (err: any) {
            console.error('Vitals submission error:', err);
            setError(err.info?.message || 'Failed to save vitals. Please check your inputs and try again.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {(error || mutationError) && (
                <div className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                    {error || mutationError?.message}
                </div>
            )}

            {/* Date Input */}
            <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Reading
                </label>
                <Input 
                    id="date" 
                    name="date" 
                    type="date" 
                    defaultValue={new Date().toISOString().split('T')[0]} 
                />
            </div>

            {/* BP Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="bpSystolic" className="block text-sm font-medium text-gray-700 mb-1">
                        BP Systolic (Upper / mmHg)
                    </label>
                    <Input 
                        id="bpSystolic" 
                        name="bpSystolic" 
                        type="number" 
                        placeholder="e.g., 120" 
                        required 
                        min="50" 
                        max="300" 
                    />
                </div>
                <div>
                    <label htmlFor="bpDiastolic" className="block text-sm font-medium text-gray-700 mb-1">
                        BP Diastolic (Lower / mmHg)
                    </label>
                    <Input 
                        id="bpDiastolic" 
                        name="bpDiastolic" 
                        type="number" 
                        placeholder="e.g., 80" 
                        required 
                        min="30" 
                        max="200" 
                    />
                </div>
            </div>

            {/* Sugar & Weight Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="sugar" className="block text-sm font-medium text-gray-700 mb-1">
                        Blood Sugar (mg/dL) - Optional
                    </label>
                    <Input 
                        id="sugar" 
                        name="sugar" 
                        type="number" 
                        placeholder="e.g., 95" 
                        min="40" 
                        max="600" 
                    />
                </div>
                <div>
                    <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">
                        Weight (kg) - Optional
                    </label>
                    <Input 
                        id="weight" 
                        name="weight" 
                        type="number" 
                        step="0.1" 
                        placeholder="e.g., 75.5" 
                        min="20" 
                        max="300" 
                    />
                </div>
            </div>

            {/* Notes Input */}
            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                </label>
                <textarea 
                    id="notes" 
                    name="notes" 
                    rows={3} 
                    placeholder="E.g., Felt tired, took medicine, fasting status..."
                    className="flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                />
            </div>

            <Button 
                type="submit" 
                className="w-full" 
                size="lg" 
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> 
                        Saving Vitals...
                    </>
                ) : (
                    'Save Vitals Entry'
                )}
            </Button>

            {/* Info Text */}
            <div className="text-xs text-gray-500 text-center">
                <p>💡 All readings will be saved separately in your health timeline</p>
            </div>
        </form>
    );
}