/**
 * Auth Routes
 * ───────────
 * All authentication endpoints are public (no JWT required).
 * Rate limiting is applied to login to prevent brute-force attacks.
 * Validation middleware runs before the controller.
 */

import { Router } from 'express';
import * as authController from './auth.controller.js';
import { registerRules, loginRules } from './auth.validation.js';
import validate from '../../middlewares/validate.js';
import { loginRateLimit } from '../../middlewares/rateLimiter.js';

const router = Router();

// POST /api/auth/register — Create a new USER account
router.post('/register', registerRules, validate, authController.register);

// POST /api/auth/login — Authenticate and receive tokens
router.post('/login', loginRateLimit, loginRules, validate, authController.login);

// POST /api/auth/refresh — Rotate refresh token (reads cookie)
router.post('/refresh', authController.refresh);

// POST /api/auth/logout — Revoke refresh token and clear cookie
router.post('/logout', authController.logout);

export default router;
