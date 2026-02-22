/**
 * Admin Service
 * ─────────────
 * Business logic for admin dashboard endpoints.
 * Computes nextCursor for pagination from the query results.
 */

import * as adminRepo from './admin.repository.js';
import { PAGINATION } from '../../config/constants.js';

/**
 * Get total number of schools.
 * @returns {Promise<{ total: number }>}
 */
export async function getTotalSchools() {
    const total = await adminRepo.countSchools();
    return { total };
}

/**
 * Get total number of users.
 * @returns {Promise<{ total: number }>}
 */
export async function getTotalUsers() {
    const total = await adminRepo.countUsers();
    return { total };
}

/**
 * Get user count per school.
 * @returns {Promise<object[]>}
 */
export async function getUsersPerSchool() {
    return adminRepo.usersPerSchool();
}

/**
 * Get paginated user list with optional school filter.
 * @param {{ cursor?: number, limit?: number, schoolId?: number }} params
 * @returns {Promise<{ users: object[], nextCursor: number|null }>}
 */
export async function getUsers({ cursor, limit, schoolId }) {
    const effectiveLimit = Math.min(limit || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);

    const users = await adminRepo.findUsers({
        cursor: cursor || null,
        limit: effectiveLimit,
        schoolId: schoolId || null,
    });

    // Compute nextCursor: if we received a full page, the last item's ID is the cursor
    const nextCursor = users.length === effectiveLimit
        ? users[users.length - 1].id
        : null;

    return { users, nextCursor };
}
