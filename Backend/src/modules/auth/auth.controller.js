/**
 * Auth Controller
 * ───────────────
 * Thin transport layer — extracts request data, delegates to the service,
 * and formats the response. No business logic or SQL here.
 *
 * Dual-client support (web + mobile):
 * - Refresh token is sent in BOTH the response body AND an HttpOnly cookie.
 * - Web frontends use the cookie (XSS-proof, automatic).
 * - Mobile apps (Flutter) read the body and store in secure storage.
 * - On refresh/logout, the token is accepted from either the cookie OR the body.
 */

import * as authService from './auth.service.js';
import { sendSuccess } from '../../utils/response.js';
import { setRefreshTokenCookie, clearRefreshTokenCookie } from '../../utils/token.js';
import { AUTH } from '../../config/constants.js';

export async function register(req, res, next) {
    try {
        const user = await authService.register(req.body);
        return sendSuccess(res, user, 201, 'User registered successfully.');
    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { user, accessToken, refreshToken } = await authService.login(req.body);

        // Set refresh token in HttpOnly cookie (for web clients)
        setRefreshTokenCookie(res, refreshToken);

        // Include refreshToken in body too (for mobile clients using secure storage)
        return sendSuccess(res, { user, accessToken, refreshToken }, 200, 'Login successful.');
    } catch (err) {
        next(err);
    }
}

export async function refresh(req, res, next) {
    try {
        // Accept refresh token from cookie (web) OR request body (mobile)
        const oldToken = req.cookies[AUTH.REFRESH_TOKEN_COOKIE_NAME] || req.body.refreshToken;
        const { accessToken, refreshToken } = await authService.refresh(oldToken);

        // Rotate: set the new refresh token cookie (for web clients)
        setRefreshTokenCookie(res, refreshToken);

        // Include refreshToken in body too (for mobile clients)
        return sendSuccess(res, { accessToken, refreshToken }, 200, 'Tokens refreshed successfully.');
    } catch (err) {
        next(err);
    }
}

export async function logout(req, res, next) {
    try {
        // Accept refresh token from cookie (web) OR request body (mobile)
        const token = req.cookies[AUTH.REFRESH_TOKEN_COOKIE_NAME] || req.body.refreshToken;
        await authService.logout(token);

        // Clear the cookie regardless of token validity
        clearRefreshTokenCookie(res);

        return sendSuccess(res, null, 200, 'Logged out successfully.');
    } catch (err) {
        next(err);
    }
}
