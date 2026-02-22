/**
 * Users API
 * ─────────
 * API functions for user management endpoints.
 */

import api from '../../../services/axios';

export async function getUsers({ cursor, limit = 20, schoolId, signal }) {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    if (limit) params.set('limit', limit);
    if (schoolId) params.set('schoolId', schoolId);

    const response = await api.get(`/api/admin/users?${params.toString()}`, { signal });
    return response.data;
}

export async function getSchoolsForFilter(signal) {
    const response = await api.get('/api/schools', { signal });
    return response.data;
}
