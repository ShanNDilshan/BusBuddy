/**
 * Application Constants
 * ─────────────────────
 * Centralizes all magic numbers and configuration values.
 * Using named constants improves readability and makes
 * values easy to find and modify across the codebase.
 */

export const AUTH = Object.freeze({
    ACCESS_TOKEN_EXPIRY: '15m',
    REFRESH_TOKEN_EXPIRY: '7d',
    REFRESH_TOKEN_EXPIRY_MS: 7 * 24 * 60 * 60 * 1000,   // 7 days in ms
    BCRYPT_SALT_ROUNDS: 12,
    REFRESH_TOKEN_COOKIE_NAME: 'refresh_token',
});

export const ROLES = Object.freeze({
    ADMIN: 'ADMIN',
    USER: 'USER',
});

export const PAGINATION = Object.freeze({
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
});

export const RATE_LIMIT = Object.freeze({
    LOGIN_MAX_ATTEMPTS: 5,
    LOGIN_WINDOW_SECONDS: 15 * 60,       // 15 minutes
    GENERAL_MAX_REQUESTS: 100,
    GENERAL_WINDOW_SECONDS: 60,          // 1 minute
});
