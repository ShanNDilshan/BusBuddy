/**
 * Sidebar
 * ───────
 * Navigation sidebar with:
 * - Brand logo area
 * - Navigation links with icons
 * - Collapse toggle (desktop)
 * - Slide-in on mobile
 */

import { NavLink } from 'react-router-dom';
import {
    HomeIcon,
    UsersIcon,
    MapIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, end: true },
    { name: 'Users', href: '/dashboard/users', icon: UsersIcon },
    { name: 'Live Map', href: '/dashboard/map', icon: MapIcon },
];

export default function Sidebar({ open, collapsed, onClose, onToggleCollapse }) {
    return (
        <>
            {/* Sidebar */}
            <aside
                className={`
          fixed top-0 left-0 z-50 h-full bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700
          transition-all duration-300 flex flex-col
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
          w-64
        `}
            >
                {/* Header */}
                <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {/* Bus icon */}
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-brand-400 flex items-center justify-center">
                            <span className="text-white text-lg font-bold">B</span>
                        </div>
                        {!collapsed && (
                            <div className="animate-fade-in">
                                <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                    BUSBUDDY
                                </h1>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest -mt-0.5">
                                    Admin Panel
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Close button (mobile) */}
                    <button
                        onClick={onClose}
                        className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.href}
                            end={item.end}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${collapsed ? 'justify-center' : ''}
                ${isActive
                                    ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-500 dark:text-brand-300'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5 flex-shrink-0" />
                            {!collapsed && <span className="animate-fade-in">{item.name}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Collapse toggle (desktop only) */}
                <div className="hidden lg:block p-3 border-t border-slate-200 dark:border-slate-700">
                    <button
                        onClick={onToggleCollapse}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                        {collapsed ? (
                            <ChevronRightIcon className="w-5 h-5" />
                        ) : (
                            <>
                                <ChevronLeftIcon className="w-5 h-5" />
                                <span>Collapse</span>
                            </>
                        )}
                    </button>
                </div>
            </aside>
        </>
    );
}
