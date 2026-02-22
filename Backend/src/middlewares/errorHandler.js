/**
 * Centralized Error Handler
 * ─────────────────────────
 * Final Express error-handling middleware (4-argument signature).
 *
 * Strategy:
 * - Operational errors (AppError): return the error message to the client
 * - Programming errors: log full stack, return generic 500 to the client
 *
 * This ensures we never leak implementation details in production
 * while still providing useful errors during development.
 */

import env from '../config/env.js';
import logger from '../config/logger.js';

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, _next) {
    // Default to 500 if no status code is set
    const statusCode = err.statusCode || 500;
    const isOperational = err.isOperational || false;

    const context = {
        requestId: req?.requestId,
        path: req?.originalUrl,
        method: req?.method,
        userId: req?.user?.userId,
        role: req?.user?.role,
        statusCode,
    };

    // Always log the error internally
    if (!isOperational) {
        logger.error('Unhandled error', {
            ...context,
            message: err.message,
            stack: err.stack,
        });
    } else {
        logger.warn('Operational error', {
            ...context,
            message: err.message,
        });
    }

    // Build client-facing response
    const response = {
        success: false,
        message: isOperational
            ? err.message
            : 'An unexpected error occurred. Please try again later.',
    };

    // Include stack trace only in development for debugging
    if (env.NODE_ENV === 'development' && !isOperational) {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
}
