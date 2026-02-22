/**
 * Auth API
 * ────────
 * API functions for authentication endpoints.
 * These do NOT use the interceptor-enabled instance for login/refresh
 * to avoid circular dependencies and infinite refresh loops.
 */

import api from '../../../services/axios';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Login — uses raw axios (no interceptor) since we don't have a token yet.
 */
export async function loginAdmin({ email, password, school_id }) {
    const response = await axios.post(
        `${BASE_URL}/api/auth/login`,
        { email, password, school_id },
        { withCredentials: true },
    );
    return response.data;
}

/**
 * Refresh — uses raw axios to prevent interceptor recursion.
 */
export async function refreshToken() {
    const response = await axios.post(
        `${BASE_URL}/api/auth/refresh`,
        {},
        { withCredentials: true },
    );
    return response.data;
}

/**
 * Logout — uses the authenticated instance.
 */
export async function logoutUser() {
    const response = await api.post('/api/auth/logout');
    return response.data;
}

/**
 * Get schools — public endpoint, raw axios.
 */
export async function getSchools() {
    const response = await axios.get(`${BASE_URL}/api/schools`);
    return response.data;
}
