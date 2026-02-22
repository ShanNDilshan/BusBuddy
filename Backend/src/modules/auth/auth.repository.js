/**
 * Auth Repository
 * ───────────────
 * Pure data-access layer — contains ONLY parameterized SQL queries.
 * No business logic, no error interpretation. That's the service's job.
 *
 * Every query uses $1, $2... placeholders to prevent SQL injection.
 */

import pool from '../../database/pool.js';

/**
 * Find a user by email address.
 * @param {string} email
 * @returns {Promise<object|null>}
 */
export async function findUserByEmail(email) {
    const { rows } = await pool.query(
        'SELECT id, full_name, email, password, role, school_id, created_at FROM users WHERE email = $1',
        [email],
    );
    return rows[0] || null;
}

/**
 * Find a user by their ID.
 * @param {number} userId
 * @returns {Promise<object|null>}
 */
export async function findUserById(userId) {
    const { rows } = await pool.query(
        'SELECT id, full_name, email, role, school_id, created_at FROM users WHERE id = $1',
        [userId],
    );
    return rows[0] || null;
}

/**
 * Insert a new user.
 * @param {{ full_name: string, email: string, passwordHash: string, role: string, school_id: number }} data
 * @returns {Promise<object>} The created user (without password)
 */
export async function createUser({ full_name, email, passwordHash, role, school_id }) {
    const { rows } = await pool.query(
        `INSERT INTO users (full_name, email, password, role, school_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, role, school_id, created_at`,
        [full_name, email, passwordHash, role, school_id],
    );
    return rows[0];
}

/**
 * Store a hashed refresh token in the database.
 * @param {number} userId
 * @param {string} tokenHash - SHA-256 hash of the raw token
 * @param {Date} expiresAt
 * @returns {Promise<object>}
 */
export async function storeRefreshToken(userId, tokenHash, expiresAt) {
    const { rows } = await pool.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING id`,
        [userId, tokenHash, expiresAt],
    );
    return rows[0];
}

/**
 * Find a valid (non-revoked, non-expired) refresh token for a user.
 * @param {number} userId
 * @param {string} tokenHash
 * @returns {Promise<object|null>}
 */
export async function findValidRefreshToken(userId, tokenHash) {
    const { rows } = await pool.query(
        `SELECT id, user_id, token_hash, expires_at, revoked
     FROM refresh_tokens
     WHERE user_id = $1
       AND token_hash = $2
       AND revoked = FALSE
       AND expires_at > NOW()`,
        [userId, tokenHash],
    );
    return rows[0] || null;
}

/**
 * Revoke a specific refresh token by ID.
 * @param {number} tokenId
 * @returns {Promise<void>}
 */
export async function revokeRefreshToken(tokenId) {
    await pool.query(
        'UPDATE refresh_tokens SET revoked = TRUE WHERE id = $1',
        [tokenId],
    );
}

/**
 * Revoke all refresh tokens for a user (e.g., on password change).
 * @param {number} userId
 * @returns {Promise<void>}
 */
export async function revokeAllUserRefreshTokens(userId) {
    await pool.query(
        'UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1 AND revoked = FALSE',
        [userId],
    );
}
