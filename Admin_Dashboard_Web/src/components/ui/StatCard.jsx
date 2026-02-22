import { memo } from 'react';

function StatCard({ icon: Icon, label, value, subtext, color = 'brand', loading = false }) {
    const colorClasses = {
        brand: 'bg-brand-50 dark:bg-brand-900/30 text-brand-500 dark:text-brand-300',
        amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-500 dark:text-amber-300',
        blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-300',
        emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 dark:text-emerald-300',
        purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-500 dark:text-purple-300',
    };

    if (loading) {
        return (
            <div className="card p-6 animate-pulse">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1 space-y-3">
                        <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                        <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                        <div className="h-3 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="card p-6 hover:shadow-soft transition-shadow duration-300 animate-slide-up">
            <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
                    {Icon && <Icon className="w-6 h-6" />}
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </p>
                    {subtext && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtext}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default memo(StatCard);
