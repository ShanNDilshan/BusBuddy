/**
 * Dashboard API
 * ─────────────
 * API functions for dashboard summary endpoints.
 */

import api from '../../../services/axios';

export async function getTotalSchools(signal) {
    const response = await api.get('/api/admin/total-schools', { signal });
    return response.data;
}

export async function getTotalUsers(signal) {
    const response = await api.get('/api/admin/total-users', { signal });
    return response.data;
}

export async function getUsersPerSchool(signal) {
    const response = await api.get('/api/admin/users-per-school', { signal });
    return response.data;
}
