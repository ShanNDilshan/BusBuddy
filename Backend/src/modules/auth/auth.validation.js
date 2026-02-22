/**
 * Auth Validation Rules
 * ─────────────────────
 * express-validator chain definitions for auth endpoints.
 * Separated from controller to keep validation declarative
 * and easily testable.
 */

import { body } from 'express-validator';

export const registerRules = [
    body('full_name')
        .trim()
        .notEmpty()
        .withMessage('Full name is required.')
        .isLength({ max: 255 })
        .withMessage('Full name must not exceed 255 characters.'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('A valid email address is required.')
        .normalizeEmail(),

    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long.')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter.')
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number.'),

    body('school_id')
        .optional({ values: 'null' })
        .isInt({ min: 1 })
        .withMessage('A valid school ID is required if provided.')
        .toInt(),
];

export const loginRules = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('A valid email address is required.')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password is required.'),

    body('school_id')
        .optional({ values: 'null' })
        .isInt({ min: 1 })
        .withMessage('A valid school ID is required if provided.')
        .toInt(),
];
