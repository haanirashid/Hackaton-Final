// src/components/core/Header.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { Bell, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function Header() {
    const { user } = useAuth();

    return (
        <header className="flex justify-between items-center p-4 border-b bg-white shadow-sm">
            {/* Dynamic Page Title - Could be improved with usePathname */}
            <h1 className="text-2xl font-semibold text-gray-900">
                Welcome back, {user?.name.split(' ')[0] || 'User'}!
            </h1>
            
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" aria-label="Notifications">
                    <Bell className="w-5 h-5 text-gray-600" />
                </Button>
                
                {/* User Profile Placeholder */}
                <div className="flex items-center space-x-2 cursor-pointer p-2 rounded-full hover:bg-gray-100 transition">
                    <UserCircle className="w-8 h-8 text-primary" />
                    <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                        {user?.email}
                    </span>
                </div>
            </div>
        </header>
    );
}