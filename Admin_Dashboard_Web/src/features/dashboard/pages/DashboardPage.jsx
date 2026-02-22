/**
 * Dashboard Page
 * ──────────────
 * Admin home screen with:
 * - Summary stat cards (parallel queries)
 * - Users per school breakdown
 * - Quick overview
 */

import { useQuery } from '@tanstack/react-query';
import {
    AcademicCapIcon,
    UsersIcon,
    ChartBarIcon,
} from '@heroicons/react/24/outline';
import StatCard from '../../../components/ui/StatCard';
import ErrorState from '../../../components/ui/ErrorState';

export default function DashboardPage() {
    // Parallel queries for summary data
    const schoolsQuery = useQuery({
        queryKey: ['admin', 'total-schools'],
        queryFn: ({ signal }) => import('../api/dashboardApi').then(m => m.getTotalSchools(signal)),
    });

    const usersQuery = useQuery({
        queryKey: ['admin', 'total-users'],
        queryFn: ({ signal }) => import('../api/dashboardApi').then(m => m.getTotalUsers(signal)),
    });

    const usersPerSchoolQuery = useQuery({
        queryKey: ['admin', 'users-per-school'],
        queryFn: ({ signal }) => import('../api/dashboardApi').then(m => m.getUsersPerSchool(signal)),
    });

    const hasError = schoolsQuery.isError || usersQuery.isError;
    const errorMessage = schoolsQuery.error?.message || usersQuery.error?.message || 'Failed to load dashboard data';

    if (hasError && !schoolsQuery.data && !usersQuery.data) {
        return (
            <ErrorState
                title="Failed to load dashboard"
                description={errorMessage}
                onRetry={() => {
                    schoolsQuery.refetch();
                    usersQuery.refetch();
                    usersPerSchoolQuery.refetch();
                }}
            />
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Overview of your school management platform
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                <StatCard
                    icon={AcademicCapIcon}
                    label="Total Schools"
                    value={schoolsQuery.data?.data?.total ?? '—'}
                    subtext="Registered schools"
                    color="brand"
                    loading={schoolsQuery.isLoading}
                />
                <StatCard
                    icon={UsersIcon}
                    label="Total Users"
                    value={usersQuery.data?.data?.total ?? '—'}
                    subtext="Active users across all schools"
                    color="blue"
                    loading={usersQuery.isLoading}
                />
                <StatCard
                    icon={ChartBarIcon}
                    label="Schools with Users"
                    value={
                        usersPerSchoolQuery.data?.data
                            ? usersPerSchoolQuery.data.data.filter((s) => s.user_count > 0).length
                            : '—'
                    }
                    subtext="Schools that have active users"
                    color="emerald"
                    loading={usersPerSchoolQuery.isLoading}
                />
            </div>

            {/* Users per School Breakdown */}
            <div className="card overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Users per School
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Distribution of users across schools
                    </p>
                </div>

                {usersPerSchoolQuery.isLoading ? (
                    <div className="p-6 space-y-4 animate-pulse">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
                                <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full" />
                                <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded" />
                            </div>
                        ))}
                    </div>
                ) : usersPerSchoolQuery.isError ? (
                    <div className="p-6">
                        <ErrorState
                            description="Failed to load users per school data"
                            onRetry={() => usersPerSchoolQuery.refetch()}
                        />
                    </div>
                ) : (
                    <div className="p-6 space-y-4">
                        {usersPerSchoolQuery.data?.data?.map((school) => {
                            const maxCount = Math.max(
                                ...usersPerSchoolQuery.data.data.map((s) => s.user_count),
                                1,
                            );
                            const percentage = (school.user_count / maxCount) * 100;

                            return (
                                <div key={school.school_id} className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 w-40 truncate">
                                        {school.school_name}
                                    </span>
                                    <div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-brand-400 to-brand-300 rounded-full transition-all duration-500"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white w-12 text-right">
                                        {school.user_count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
