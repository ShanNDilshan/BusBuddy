import { Link } from 'react-router-dom';
import { ShieldExclamationIcon } from '@heroicons/react/24/outline';

export default function UnauthorizedPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark px-4">
            <div className="text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 mb-6">
                    <ShieldExclamationIcon className="w-10 h-10 text-red-500" />
                </div>
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Access Denied</h1>
                <p className="text-lg text-slate-600 dark:text-slate-400 mb-2">
                    You don't have permission to access this page.
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-500 mb-8">
                    Only administrators can access the dashboard.
                </p>
                <Link to="/login" className="btn-primary">
                    Back to Login
                </Link>
            </div>
        </div>
    );
}
