import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
            <main className="w-full max-w-md space-y-8 bg-white dark:bg-slate-950 p-8 sm:p-10 rounded-2xl shadow-card border border-slate-200 dark:border-slate-800">
                <Outlet />
            </main>
        </div>
    );
}
