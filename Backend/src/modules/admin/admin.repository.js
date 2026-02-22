/**
 * Admin Repository
 * ────────────────
 * Data-access layer for admin dashboard queries.
 * All queries use parameterized placeholders.
 *
 * Cursor-based pagination is used instead of OFFSET/LIMIT because:
 * - OFFSET scans and skips rows → O(n) with large datasets
 * - Cursor pagination uses an indexed WHERE clause → O(log n) consistent performance
 */

import pool from '../../database/pool.js';

/**
 * Count total schools.
 * @returns {Promise<number>}
 */
export async function countSchools() {
    const { rows } = await pool.query('SELECT COUNT(*)::INTEGER AS total FROM schools');
    return rows[0].total;
}

/**
 * Count total users.
 * @returns {Promise<number>}
 */
export async function countUsers() {
    const { rows } = await pool.query('SELECT COUNT(*)::INTEGER AS total FROM users');
    return rows[0].total;
}

/**
 * Get user count per school (LEFT JOIN aggregation).
 * @returns {Promise<object[]>}
 */
export async function usersPerSchool() {
    const { rows } = await pool.query(`
    SELECT
      s.id          AS school_id,
      s.name        AS school_name,
      COUNT(u.id)::INTEGER AS user_count
    FROM schools s
    LEFT JOIN users u ON u.school_id = s.id
    GROUP BY s.id, s.name
    ORDER BY s.name
  `);
    return rows;
}

/**
 * Find users with cursor-based pagination and optional school filter.
 * @param {{ cursor?: number, limit: number, schoolId?: number }} params
 * @returns {Promise<object[]>}
 */
export async function findUsers({ cursor, limit, schoolId }) {
    const conditions = [];
    const values = [];
    let paramIndex = 1;

    // Cursor condition: return only rows after the cursor
    if (cursor) {
        conditions.push(`u.id > $${paramIndex}`);
        values.push(cursor);
        paramIndex++;
    }

    // Optional school filter
    if (schoolId) {
        conditions.push(`u.school_id = $${paramIndex}`);
        values.push(schoolId);
        paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Append limit as the final parameter
    values.push(limit);

    const { rows } = await pool.query(
        `SELECT
       u.id,
       u.full_name,
       u.email,
       u.role,
       u.school_id,
       s.name AS school_name,
       u.created_at
     FROM users u
     JOIN schools s ON s.id = u.school_id
     ${whereClause}
     ORDER BY u.id
     LIMIT $${paramIndex}`,
        values,
    );

    return rows;
}
