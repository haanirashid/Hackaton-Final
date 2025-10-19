// src/components/core/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, Clock, Heart, LogOut, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Reports', href: '/reports/upload', icon: Upload },
    { name: 'Vitals', href: '/vitals', icon: Heart },
    { name: 'Timeline', href: '/timeline', icon: Clock },
];

export function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();

    const NavLink = ({ item }: { item: typeof navItems[0] }) => {
        const isActive = pathname.startsWith(item.href) && item.href !== '/';
        const Icon = item.icon;
        
        return (
            <Link
                href={item.href}
                className={`flex items-center p-3 rounded-lg transition-colors text-sm font-medium ${
                    isActive 
                        ? 'bg-primary text-white shadow-lg' 
                        : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
            </Link>
        );
    };

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200 p-4 shadow-xl">
            {/* Logo and App Name */}
            <div className="flex items-center p-3 mb-8 border-b pb-4">
                <Image src="/logo.svg" alt="HealthMate Logo" width={32} height={32} />
                <span className="ml-3 text-xl font-bold text-primary">HealthMate</span>
            </div>

            {/* Navigation Links */}
            <nav className="flex-grow space-y-2">
                {navItems.map((item) => (
                    <NavLink key={item.name} item={item} />
                ))}
            </nav>

            {/* Logout Button */}
            <div className="pt-4 border-t border-gray-200">
                <button
                    onClick={logout}
                    className="flex w-full items-center p-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                </button>
            </div>
        </div>
    );
}