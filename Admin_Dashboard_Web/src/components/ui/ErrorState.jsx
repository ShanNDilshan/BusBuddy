import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

export default function ErrorState({
    title = 'Something went wrong',
    description = 'An error occurred while loading data.',
    onRetry,
}) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center mb-4">
                <ExclamationCircleIcon className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">{description}</p>
            {onRetry && (
                <button onClick={onRetry} className="btn-primary text-sm">
                    Try Again
                </button>
            )}
        </div>
    );
}
