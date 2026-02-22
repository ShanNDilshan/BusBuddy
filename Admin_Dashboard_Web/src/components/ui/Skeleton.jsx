export function SkeletonCard() {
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

export function SkeletonTable({ rows = 5, cols = 5 }) {
    return (
        <div className="card overflow-hidden animate-pulse">
            {/* Header */}
            <div className="border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="flex gap-4">
                    {Array.from({ length: cols }).map((_, i) => (
                        <div key={i} className="h-3 flex-1 bg-slate-200 dark:bg-slate-700 rounded" />
                    ))}
                </div>
            </div>
            {/* Rows */}
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div
                    key={rowIndex}
                    className="border-b border-slate-100 dark:border-slate-700/50 px-6 py-4"
                >
                    <div className="flex gap-4">
                        {Array.from({ length: cols }).map((_, colIndex) => (
                            <div
                                key={colIndex}
                                className="h-3 flex-1 bg-slate-200 dark:bg-slate-700 rounded"
                                style={{ maxWidth: colIndex === 0 ? '40%' : '20%' }}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function SkeletonMap() {
    return (
        <div className="card overflow-hidden animate-pulse">
            <div className="h-[600px] bg-slate-200 dark:bg-slate-700" />
        </div>
    );
}
