/**
 * Dashboard Layout
 * ────────────────
 * Main layout wrapper with:
 * - Collapsible sidebar (desktop) / overlay slide-out (mobile)
 * - Top navbar with dark mode toggle and user info
 * - Content area with Outlet for nested routes
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <Sidebar
                open={sidebarOpen}
                collapsed={collapsed}
                onClose={() => setSidebarOpen(false)}
                onToggleCollapse={() => setCollapsed(!collapsed)}
            />

            {/* Main content area */}
            <div
                className={`transition-all duration-300 ${collapsed ? 'lg:ml-20' : 'lg:ml-64'
                    }`}
            >
                <Navbar
                    onMenuClick={() => setSidebarOpen(true)}
                    collapsed={collapsed}
                />

                <main className="p-4 md:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
