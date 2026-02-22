/**
 * Navbar
 * ──────
 * Top navigation bar with:
 * - Menu toggle (mobile)
 * - Dark mode toggle (persisted to localStorage)
 * - User info dropdown
 * - Logout button
 */

import { useState, useEffect } from 'react';
import { Bars3Icon, SunIcon, MoonIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../features/auth/context/AuthContext';

export default function Navbar({ onMenuClick }) {
    const { user, logout } = useAuth();
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('bb_theme') === 'dark' ||
                (!localStorage.getItem('bb_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
        }
        return false;
    });

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('bb_theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('bb_theme', 'light');
        }
    }, [isDark]);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between h-full px-4 md:px-6">
                {/* Left section */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <Bars3Icon className="w-5 h-5" />
                    </button>

                    <div className="hidden md:block">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Welcome back{user?.full_name ? `, ${user.full_name}` : ''}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                </div>

                {/* Right section */}
                <div className="flex items-center gap-2">
                    {/* Dark mode toggle */}
                    <button
                        onClick={() => setIsDark(!isDark)}
                        className="p-2.5 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
                        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                    </button>

                    {/* User badge */}
                    <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-600">
                        <div className="w-8 h-8 rounded-full bg-brand-400 flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                                {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
                            </span>
                        </div>
                        <div className="hidden md:block">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate max-w-[120px]">
                                {user?.full_name || 'Admin'}
                            </p>
                            <p className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">
                                {user?.role || 'ADMIN'}
                            </p>
                        </div>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="p-2.5 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                        title="Logout"
                    >
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}
