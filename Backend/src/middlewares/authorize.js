/**
 * Role-Based Authorization Middleware
 * ────────────────────────────────────
 * Factory function that returns middleware checking `req.user.role`
 * against an allow-list of roles.
 *
 * Must be used AFTER authenticate middleware so `req.user` is populated.
 *
 * Usage:
 *   router.get('/admin/stats', authenticate, authorize('ADMIN'), controller.getStats);
 */

import logger from '../config/logger.js';
import AppError from '../utils/AppError.js';

/**
 * @param  {...string} allowedRoles - Roles permitted to access the route
 * @returns {import('express').RequestHandler}
 */
export default function authorize(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user) {
            logger.warn('Authorization failed: unauthenticated', {
                requestId: req.requestId,
                path: req.originalUrl,
                requiredRoles: allowedRoles,
            });
            return next(new AppError('Authentication required.', 401));
        }

        if (!allowedRoles.includes(req.user.role)) {
            logger.warn('Authorization failed: forbidden', {
                requestId: req.requestId,
                path: req.originalUrl,
                requiredRoles: allowedRoles,
                role: req.user.role,
                userId: req.user.userId,
            });
            return next(
                new AppError('Forbidden. You do not have permission to access this resource.', 403),
            );
        }

        logger.debug('Authorization successful', {
            requestId: req.requestId,
            path: req.originalUrl,
            role: req.user.role,
            userId: req.user.userId,
        });

        next();
    };
}
