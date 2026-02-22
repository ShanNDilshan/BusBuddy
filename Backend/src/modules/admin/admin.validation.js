/**
 * Admin Validation Rules
 * ──────────────────────
 * Query parameter validation for cursor-paginated user listing.
 */

import { query } from 'express-validator';
import { PAGINATION } from '../../config/constants.js';

export const getUsersRules = [
    query('cursor')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Cursor must be a non-negative integer.')
        .toInt(),

    query('limit')
        .optional()
        .isInt({ min: 1, max: PAGINATION.MAX_LIMIT })
        .withMessage(`Limit must be between 1 and ${PAGINATION.MAX_LIMIT}.`)
        .toInt(),

    query('schoolId')
        .optional()
        .isInt({ min: 1 })
        .withMessage('School ID must be a positive integer.')
        .toInt(),
];
