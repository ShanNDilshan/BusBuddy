import { InboxIcon } from '@heroicons/react/24/outline';

export default function EmptyState({
    title = 'No data found',
    description = 'There are no items to display at the moment.',
    icon: Icon = InboxIcon,
}) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <Icon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
        </div>
    );
}
