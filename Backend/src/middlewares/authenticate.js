/**
 * JWT Authentication Middleware
 * ────────────────────────────
 * Extracts the Bearer token from the Authorization header,
 * verifies it against the access token secret, and attaches
 * the decoded payload to `req.user`.
 *
 * This middleware does NOT check roles — that's handled by authorize.js.
 * Keeping concerns separated allows flexible composition in route definitions.
 */

import logger from '../config/logger.js';
import AppError from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/token.js';

export default function authenticate(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            logger.warn('Authentication missing', { requestId: req.requestId, path: req.originalUrl });
            throw new AppError('Authentication required. Please provide a valid token.', 401);
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyAccessToken(token);

        // Attach user payload for downstream middleware and controllers
        req.user = {
            userId: decoded.userId,
            role: decoded.role,
        };

        logger.debug('Authentication successful', {
            requestId: req.requestId,
            userId: decoded.userId,
            role: decoded.role,
            path: req.originalUrl,
        });

        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            logger.warn('Access token expired', { requestId: req.requestId, path: req.originalUrl });
            return next(new AppError('Access token has expired. Please refresh your session.', 401));
        }
        if (err.name === 'JsonWebTokenError') {
            logger.warn('Invalid access token', { requestId: req.requestId, path: req.originalUrl });
            return next(new AppError('Invalid access token.', 401));
        }
        logger.error('Authentication error', {
            requestId: req.requestId,
            path: req.originalUrl,
            error: err.message,
        });
        next(err);
    }
}
