'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Zap, Heart, FileText, Loader2 } from 'lucide-react';

export default function RootPage() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace('/dashboard');
        }
    }, [isAuthenticated, isLoading, router]);

    // Show a loading spinner while checking auth status
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-seconary-light">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p className="text-lg text-primary">Checking Session...</p>
            </div>
        );
    }
    
    // Landing Page Content (for Unauthenticated Users)
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
                <header className="text-center mb-12">
                    <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h1 className="text-5xl font-extrabold text-gray-900 mb-3">
                        HealthMate – Sehat ka Smart Dost
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Your AI-powered personal health companion. Upload reports, get simple explanations, and track your vitals.
                    </p>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mb-12">
                    <FeatureCard icon={<FileText className="w-6 h-6 text-primary" />} title="AI Report Analysis" description="Let Gemini read your PDF/image reports and provide insights." />
                    <FeatureCard icon={<Heart className="w-6 h-6 text-primary" />} title="Vitals Tracking" description="Manually add BP, Sugar, and Weight readings to monitor trends." />
                    <FeatureCard icon={<Zap className="w-6 h-6 text-primary" />} title="Bilingual Summaries" description="Get summaries in English and Roman Urdu (Aapki Zaban Mein)." />
                </main>
                
                <footer className="flex space-x-4">
                    <Link href="/login" passHref>
                        <Button size="lg">Log In</Button>
                    </Link>
                    <Link href="/register" passHref>
                        <Button size="lg" variant="outline">Create Account</Button>
                    </Link>
                </footer>
            </div>
        );
    }

    return null;
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="p-6 bg-white rounded-xl shadow-lg border border-gray-100 text-center">
        <div className="flex justify-center mb-3">{icon}</div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
    </div>
);