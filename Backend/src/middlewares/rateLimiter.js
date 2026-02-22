/**
 * Rate Limiting Middleware
 * ────────────────────────
 * Uses in-memory rate limiting via rate-limiter-flexible.
 *
 * Two limiters:
 * 1. Login limiter — strict (5 attempts / 15 min per IP) to prevent brute-force
 * 2. General API limiter — moderate (100 req / min per IP) for DDoS mitigation
 *
 * For production clusters, swap RateLimiterMemory with RateLimiterRedis
 * to share state across instances.
 */

import { RateLimiterMemory } from 'rate-limiter-flexible';
import { RATE_LIMIT } from '../config/constants.js';
import logger from '../config/logger.js';
import { sendError } from '../utils/response.js';

// ── Login rate limiter ──
const loginLimiter = new RateLimiterMemory({
    points: RATE_LIMIT.LOGIN_MAX_ATTEMPTS,
    duration: RATE_LIMIT.LOGIN_WINDOW_SECONDS,
    keyPrefix: 'login',
});

// ── General API rate limiter ──
const generalLimiter = new RateLimiterMemory({
    points: RATE_LIMIT.GENERAL_MAX_REQUESTS,
    duration: RATE_LIMIT.GENERAL_WINDOW_SECONDS,
    keyPrefix: 'general',
});

/**
 * Apply login-specific rate limiting (by IP).
 */
export async function loginRateLimit(req, res, next) {
    try {
        await loginLimiter.consume(req.ip);
        next();
    } catch (rateLimiterRes) {
        const retryAfter = Math.ceil(rateLimiterRes.msBeforeNext / 1000);
        res.set('Retry-After', String(retryAfter));
        logger.warn('Login rate limit exceeded', {
            requestId: req.requestId,
            ip: req.ip,
            retryAfterSeconds: retryAfter,
        });
        return sendError(
            res,
            `Too many login attempts. Please try again after ${retryAfter} seconds.`,
            429,
        );
    }
}

/**
 * Apply general API rate limiting (by IP).
 */
export async function generalRateLimit(req, res, next) {
    try {
        await generalLimiter.consume(req.ip);
        next();
    } catch (rateLimiterRes) {
        const retryAfter = Math.ceil(rateLimiterRes.msBeforeNext / 1000);
        res.set('Retry-After', String(retryAfter));
        logger.warn('General rate limit exceeded', {
            requestId: req.requestId,
            ip: req.ip,
            retryAfterSeconds: retryAfter,
        });
        return sendError(
            res,
            `Too many requests. Please try again after ${retryAfter} seconds.`,
            429,
        );
    }
}
