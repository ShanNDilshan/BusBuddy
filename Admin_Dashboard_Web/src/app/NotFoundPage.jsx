import { Link } from 'react-router-dom';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark px-4">
            <div className="text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-6">
                    <ExclamationTriangleIcon className="w-10 h-10 text-amber-500" />
                </div>
                <h1 className="text-6xl font-bold text-slate-900 dark:text-white mb-2">404</h1>
                <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
                    The page you're looking for doesn't exist.
                </p>
                <Link to="/dashboard" className="btn-primary">
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
}
