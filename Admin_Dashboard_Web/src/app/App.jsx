/**
 * App Component
 * ─────────────
 * Root component that sets up providers:
 * - QueryClientProvider (TanStack Query)
 * - AuthProvider (Auth Context)
 * - RouterProvider (React Router)
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../features/auth/context/AuthContext';
import ErrorBoundary from '../components/ErrorBoundary';
import router from './router';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000,   // 10 minutes (formerly cacheTime)
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});

export default function App() {
    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <RouterProvider router={router} />
                </AuthProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}
