export default function LoadingScreen() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
            <div className="text-center animate-fade-in">
                <div className="relative w-16 h-16 mx-auto mb-4">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-700"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-400 animate-spin"></div>
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading...</p>
            </div>
        </div>
    );
}
