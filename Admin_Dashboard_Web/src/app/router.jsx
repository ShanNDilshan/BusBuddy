/**
 * Router Configuration
 * ────────────────────
 * Lazy-loaded routes with ProtectedRoute wrapper.
 * Only ADMIN role can access dashboard routes.
 */

import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingScreen from '../components/ui/LoadingScreen';

// ── Lazy-loaded pages ──
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const UsersPage = lazy(() => import('../features/users/pages/UsersPage'));
const MapPage = lazy(() => import('../features/map/pages/MapPage'));
const NotFoundPage = lazy(() => import('./NotFoundPage'));
const UnauthorizedPage = lazy(() => import('../features/auth/pages/UnauthorizedPage'));

function SuspenseWrapper({ children }) {
    return <Suspense fallback={<LoadingScreen />}>{children}</Suspense>;
}

const router = createBrowserRouter([
    {
        path: '/login',
        element: (
            <SuspenseWrapper>
                <LoginPage />
            </SuspenseWrapper>
        ),
    },
    {
        path: '/unauthorized',
        element: (
            <SuspenseWrapper>
                <UnauthorizedPage />
            </SuspenseWrapper>
        ),
    },
    {
        path: '/dashboard',
        element: (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: (
                    <SuspenseWrapper>
                        <DashboardPage />
                    </SuspenseWrapper>
                ),
            },
            {
                path: 'users',
                element: (
                    <SuspenseWrapper>
                        <UsersPage />
                    </SuspenseWrapper>
                ),
            },
            {
                path: 'map',
                element: (
                    <SuspenseWrapper>
                        <MapPage />
                    </SuspenseWrapper>
                ),
            },
        ],
    },
    {
        path: '/',
        element: <Navigate to="/dashboard" replace />,
    },
    {
        path: '*',
        element: (
            <SuspenseWrapper>
                <NotFoundPage />
            </SuspenseWrapper>
        ),
    },
]);

export default router;
