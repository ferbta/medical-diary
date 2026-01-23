'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Book, Tag } from 'lucide-react';
import { clsx } from 'clsx';

export default function Navbar() {
    const pathname = usePathname();

    const navItems = [
        { name: 'Tổng quan', href: '/dashboard', icon: Activity },
        { name: 'Ghi chép mới', href: '/diary/new', icon: Book },
        { name: 'Quản lý thẻ', href: '/tags', icon: Tag },
    ];

    return (
        <nav className="border-b border-border/40 glass sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/dashboard" className="text-lg sm:text-xl font-bold text-sky-400 flex items-center gap-2">
                            <Activity className="h-5 w-5 sm:h-6 sm:w-6" />
                            <span>Hồ sơ khám thai</span>
                        </Link>
                    </div>
                    <div className="flex space-x-4">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={clsx(
                                        'px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2',
                                        isActive
                                            ? 'bg-slate-800 text-sky-400'
                                            : 'text-slate-400 hover:text-sky-300 hover:bg-slate-800/50'
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span className="hidden sm:inline">{item.name}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </nav>
    );
}
