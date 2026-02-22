/**
 * Auth Service
 * ────────────
 * Business logic layer for authentication.
 * Orchestrates repositories, hashing, and token generation.
 *
 * Key security decisions:
 * - Registration always forces role to 'USER' — prevents privilege escalation
 * - Login validates school_id matches user's record — prevents cross-school access
 * - Refresh always rotates: old token revoked, new token issued
 * - Only SHA-256 hash of refresh token stored in DB
 * - Refresh token reuse triggers revocation of ALL user sessions (security measure)
 */

import * as authRepo from './auth.repository.js';
import * as schoolRepo from '../school/school.repository.js';
import { hashPassword, comparePassword, hashToken } from '../../utils/hash.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/token.js';
import { AUTH, ROLES } from '../../config/constants.js';
import AppError from '../../utils/AppError.js';
import logger from '../../config/logger.js';

/**
 * Register a new user.
 * @param {{ full_name: string, email: string, password: string, school_id: number }} data
 * @returns {Promise<object>} Created user
 */
export async function register({ full_name, email, password, school_id }) {
    // 1. Validate that the referenced school exists (if provided)
    if (school_id) {
        const school = await schoolRepo.findById(school_id);
        if (!school) {
            throw new AppError('The selected school does not exist.', 400);
        }
    }

    // 2. Check email uniqueness
    const existingUser = await authRepo.findUserByEmail(email);
    if (existingUser) {
        throw new AppError('An account with this email already exists.', 409);
    }

    // 3. Hash password and create user — always force role to USER
    const passwordHash = await hashPassword(password);
    const user = await authRepo.createUser({
        full_name,
        email,
        passwordHash,
        role: ROLES.USER,
        school_id,
    });

    logger.info('New user registered', { userId: user.id, email: user.email });
    return user;
}

/**
 * Authenticate a user and issue token pair.
 * @param {{ email: string, password: string, school_id: number }} data
 * @returns {Promise<{ user: object, accessToken: string, refreshToken: string }>}
 */
export async function login({ email, password, school_id }) {
    // 1. Find user
    const user = await authRepo.findUserByEmail(email);
    if (!user) {
        throw new AppError('Invalid email or password.', 401);
    }

    // 2. Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
        throw new AppError('Invalid email or password.', 401);
    }

    // 3. Verify school match — prevents a user from logging into a different school
    // Skip this check for ADMINs as they are global
    if (user.role !== ROLES.ADMIN && user.school_id !== school_id) {
        throw new AppError('The selected school does not match your registered school.', 401);
    }

    // 4. Generate tokens
    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id });

    // 5. Store SHA-256 hash of refresh token
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + AUTH.REFRESH_TOKEN_EXPIRY_MS);
    await authRepo.storeRefreshToken(user.id, tokenHash, expiresAt);

    logger.info('User logged in', { userId: user.id });

    return {
        user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            school_id: user.school_id,
        },
        accessToken,
        refreshToken,
    };
}

/**
 * Rotate refresh tokens.
 * Validates the old token, revokes it, issues a new pair.
 * @param {string} oldRefreshToken - Raw JWT from cookie
 * @returns {Promise<{ accessToken: string, refreshToken: string }>}
 */
export async function refresh(oldRefreshToken) {
    if (!oldRefreshToken) {
        throw new AppError('Refresh token is required.', 401);
    }

    // 1. Verify JWT signature and expiry
    let decoded;
    try {
        decoded = verifyRefreshToken(oldRefreshToken);
    } catch {
        throw new AppError('Invalid or expired refresh token.', 401);
    }

    // 2. Check the hash against the database
    const oldHash = hashToken(oldRefreshToken);
    const storedToken = await authRepo.findValidRefreshToken(decoded.userId, oldHash);
    if (!storedToken) {
        // Possible token reuse attack — revoke all tokens for this user as a safety measure
        logger.warn('Refresh token reuse detected, revoking all sessions', { userId: decoded.userId });
        await authRepo.revokeAllUserRefreshTokens(decoded.userId);
        throw new AppError('Refresh token has been revoked. Please log in again.', 401);
    }

    // 3. Revoke the old token
    await authRepo.revokeRefreshToken(storedToken.id);

    // 4. Re-fetch user to get their current role (handles role changes between refreshes)
    const freshUser = await authRepo.findUserById(decoded.userId);
    if (!freshUser) {
        throw new AppError('User account no longer exists.', 401);
    }

    // 5. Issue new token pair
    const accessToken = generateAccessToken({ userId: freshUser.id, role: freshUser.role });
    const newRefreshToken = generateRefreshToken({ userId: freshUser.id });

    // 6. Store the new refresh token hash
    const newHash = hashToken(newRefreshToken);
    const expiresAt = new Date(Date.now() + AUTH.REFRESH_TOKEN_EXPIRY_MS);
    await authRepo.storeRefreshToken(freshUser.id, newHash, expiresAt);

    logger.info('Tokens refreshed', { userId: freshUser.id });

    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
}

/**
 * Logout — revoke the refresh token and let the controller clear the cookie.
 * @param {string} refreshTokenRaw - Raw JWT from cookie
 */
export async function logout(refreshTokenRaw) {
    if (!refreshTokenRaw) {
        return; // Nothing to revoke
    }

    try {
        const decoded = verifyRefreshToken(refreshTokenRaw);
        const tokenHash = hashToken(refreshTokenRaw);
        const storedToken = await authRepo.findValidRefreshToken(decoded.userId, tokenHash);

        if (storedToken) {
            await authRepo.revokeRefreshToken(storedToken.id);
            logger.info('User logged out', { userId: decoded.userId });
        }
    } catch {
        // Token already invalid/expired — nothing to revoke, this is fine
        logger.debug('Logout called with invalid token — ignoring');
    }
}
