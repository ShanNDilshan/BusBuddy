/**
 * Users Page
 * ──────────
 * User management table with:
 * - Cursor-based pagination (Load More)
 * - School filter dropdown
 * - Skeleton loading state
 * - Empty/error states
 * - Responsive table
 * - Memoized components
 */

import { useState, useMemo, useCallback, memo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getUsers, getSchoolsForFilter } from '../api/usersApi';
import { SkeletonTable } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ErrorState from '../../../components/ui/ErrorState';
import { UsersIcon, FunnelIcon } from '@heroicons/react/24/outline';

const UserRow = memo(function UserRow({ user }) {
    return (
        <tr className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
            <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-brand-500 dark:text-brand-300">
                            {user.full_name?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                    </div>
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {user.full_name}
                    </span>
                </div>
            </td>
            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 truncate">
                {user.email}
            </td>
            <td className="px-6 py-4">
                <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'ADMIN'
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                            : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        }`}
                >
                    {user.role}
                </span>
            </td>
            <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 truncate">
                {user.school_name}
            </td>
            <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-500">
                {new Date(user.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                })}
            </td>
        </tr>
    );
});

export default function UsersPage() {
    const [schoolFilter, setSchoolFilter] = useState('');
    const [cursors, setCursors] = useState([null]); // Stack of cursors for pagination
    const [currentPage, setCurrentPage] = useState(0);
    const queryClient = useQueryClient();

    const currentCursor = cursors[currentPage] || null;

    // Fetch schools for filter
    const schoolsQuery = useQuery({
        queryKey: ['schools', 'filter'],
        queryFn: ({ signal }) => getSchoolsForFilter(signal),
        staleTime: 10 * 60 * 1000,
    });

    // Fetch users with cursor and school filter
    const usersQuery = useQuery({
        queryKey: ['admin', 'users', { cursor: currentCursor, schoolId: schoolFilter || null }],
        queryFn: ({ signal }) =>
            getUsers({
                cursor: currentCursor,
                limit: 20,
                schoolId: schoolFilter || undefined,
                signal,
            }),
        keepPreviousData: true,
    });

    const users = useMemo(() => usersQuery.data?.data?.users || [], [usersQuery.data]);
    const nextCursor = usersQuery.data?.data?.nextCursor;

    const handleSchoolFilterChange = useCallback(
        (e) => {
            const value = e.target.value;
            setSchoolFilter(value);
            setCursors([null]);
            setCurrentPage(0);
            // Invalidate to refetch with new filter
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
        },
        [queryClient],
    );

    const handleLoadMore = useCallback(() => {
        if (nextCursor) {
            const newPage = currentPage + 1;
            setCursors((prev) => {
                const newCursors = [...prev];
                newCursors[newPage] = nextCursor;
                return newCursors;
            });
            setCurrentPage(newPage);
        }
    }, [nextCursor, currentPage]);

    const handleGoBack = useCallback(() => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    }, [currentPage]);

    const schools = useMemo(() => schoolsQuery.data?.data || [], [schoolsQuery.data]);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Manage all registered users across schools
                    </p>
                </div>

                {/* School Filter */}
                <div className="flex items-center gap-2">
                    <FunnelIcon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <select
                        value={schoolFilter}
                        onChange={handleSchoolFilterChange}
                        className="input-field py-2 text-sm min-w-[180px]"
                    >
                        <option value="">All Schools</option>
                        {schools.map((school) => (
                            <option key={school.id} value={school.id}>
                                {school.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Users Table */}
            {usersQuery.isLoading && !usersQuery.data ? (
                <SkeletonTable rows={8} cols={5} />
            ) : usersQuery.isError ? (
                <ErrorState
                    title="Failed to load users"
                    description={usersQuery.error?.message || 'An error occurred'}
                    onRetry={() => usersQuery.refetch()}
                />
            ) : users.length === 0 ? (
                <EmptyState
                    icon={UsersIcon}
                    title="No users found"
                    description={
                        schoolFilter
                            ? 'No users found for the selected school. Try a different filter.'
                            : 'No users have registered yet.'
                    }
                />
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        Name
                                    </th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        Email
                                    </th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        Role
                                    </th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        School
                                    </th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        Joined
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <UserRow key={user.id} user={user} />
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Page {currentPage + 1} · {users.length} users shown
                        </p>
                        <div className="flex items-center gap-2">
                            {currentPage > 0 && (
                                <button onClick={handleGoBack} className="btn-secondary text-sm py-2 px-4">
                                    Previous
                                </button>
                            )}
                            {nextCursor && (
                                <button
                                    onClick={handleLoadMore}
                                    disabled={usersQuery.isFetching}
                                    className="btn-primary text-sm py-2 px-4"
                                >
                                    {usersQuery.isFetching ? 'Loading...' : 'Next Page'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
