/**
 * Validation Middleware
 * ────────────────────
 * Runs after express-validator check chains and collects any errors.
 * If validation fails, returns a 422 with structured field errors
 * so the frontend can display per-field feedback.
 *
 * Usage:
 *   router.post('/register', registerRules, validate, controller.register);
 */

import { validationResult } from 'express-validator';
import logger from '../config/logger.js';
import { sendError } from '../utils/response.js';

export default function validate(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // Map to a cleaner format: [{ field, message }]
        const fieldErrors = errors.array().map((err) => ({
            field: err.path,
            message: err.msg,
        }));

        logger.warn('Validation failed', {
            requestId: req.requestId,
            path: req.originalUrl,
            fieldErrors,
        });

        return sendError(res, 'Validation failed', 422, fieldErrors);
    }

    next();
}
