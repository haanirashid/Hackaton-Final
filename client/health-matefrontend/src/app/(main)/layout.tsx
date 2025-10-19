// src/app/(main)/layout.tsx
'use client';

import { redirect } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/core/Sidebar';
import { Header } from '@/components/core/Header';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // Show a simple loading screen or spinner
    return <div className="flex h-screen items-center justify-center text-primary text-xl">Loading...</div>;
  }
  
  // Protected route check
  if (!isAuthenticated) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar - Fixed width for desktop */}
      <div className="w-64 flex-shrink-0 hidden md:block">
        <Sidebar />
      </div>
      
      {/* Main Content Area */}
      <div className="flex-grow flex flex-col">
        <Header />
        <main className="p-8 flex-grow">
          {children}
        </main>
      </div>
    </div>
  );
}