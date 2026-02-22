/**
 * Token Utilities
 * ───────────────
 * Encapsulates all JWT operations and refresh-token cookie management.
 *
 * Design decisions:
 * - Access token lives in memory (Authorization header) — short-lived, safe for XSS
 * - Refresh token lives in an HttpOnly Secure cookie — invisible to JS, immune to XSS
 * - Cookie is scoped to /api/auth to prevent unnecessary transmission on every request
 * - SameSite=Strict in production to prevent CSRF via cross-origin requests
 */

import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { AUTH } from '../config/constants.js';

const isProduction = env.NODE_ENV === 'production';

/**
 * Generate a short-lived access token.
 * @param {{ userId: number, role: string }} payload
 * @returns {string}
 */
export function generateAccessToken(payload) {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: AUTH.ACCESS_TOKEN_EXPIRY,
    });
}

/**
 * Generate a long-lived refresh token.
 * @param {{ userId: number }} payload
 * @returns {string}
 */
export function generateRefreshToken(payload) {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
        expiresIn: AUTH.REFRESH_TOKEN_EXPIRY,
    });
}

/**
 * Verify an access token.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
export function verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

/**
 * Verify a refresh token.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
export function verifyRefreshToken(token) {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

/**
 * Set the refresh token as an HttpOnly cookie on the response.
 * @param {import('express').Response} res
 * @param {string} token
 */
export function setRefreshTokenCookie(res, token) {
    res.cookie(AUTH.REFRESH_TOKEN_COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'strict' : 'lax',
        path: '/api/auth',
        maxAge: AUTH.REFRESH_TOKEN_EXPIRY_MS,
    });
}

/**
 * Clear the refresh token cookie.
 * @param {import('express').Response} res
 */
export function clearRefreshTokenCookie(res) {
    res.clearCookie(AUTH.REFRESH_TOKEN_COOKIE_NAME, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'strict' : 'lax',
        path: '/api/auth',
    });
}
