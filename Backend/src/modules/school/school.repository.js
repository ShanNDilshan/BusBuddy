/**
 * School Repository
 * ─────────────────
 * Data-access layer for school-related queries.
 * All queries are parameterized — no string interpolation.
 */

import pool from '../../database/pool.js';

/**
 * Find all schools.
 * @returns {Promise<object[]>}
 */
export async function findAll() {
    const { rows } = await pool.query(
        'SELECT id, name, address, latitude, longitude FROM schools ORDER BY name',
    );
    return rows;
}

/**
 * Find a single school by ID.
 * Used for validation (e.g., during registration).
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export async function findById(id) {
    const { rows } = await pool.query(
        'SELECT id, name, address, latitude, longitude FROM schools WHERE id = $1',
        [id],
    );
    return rows[0] || null;
}

/**
 * Find all schools with their user counts.
 * Single aggregated query using LEFT JOIN + GROUP BY.
 * LEFT JOIN ensures schools with zero users are included.
 * @returns {Promise<object[]>}
 */
export async function findAllWithUserCount() {
    const { rows } = await pool.query(`
    SELECT
      s.id,
      s.name,
      s.address,
      s.latitude,
      s.longitude,
      COUNT(u.id)::INTEGER AS user_count
    FROM schools s
    LEFT JOIN users u ON u.school_id = s.id
    GROUP BY s.id, s.name, s.address, s.latitude, s.longitude
    ORDER BY s.name
  `);
    return rows;
}
