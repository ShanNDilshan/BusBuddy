/**
 * Admin Routes
 * ────────────
 * All routes are protected by:
 * 1. authenticate — verifies JWT access token
 * 2. authorize('ADMIN') — ensures the user has ADMIN role
 *
 * This two-step middleware composition provides clear separation:
 * authenticate answers "who are you?"
 * authorize answers "are you allowed?"
 */

import { Router } from 'express';
import * as adminController from './admin.controller.js';
import { getUsersRules } from './admin.validation.js';
import authenticate from '../../middlewares/authenticate.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import { ROLES } from '../../config/constants.js';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(authenticate, authorize(ROLES.ADMIN));

// GET /api/admin/total-schools
router.get('/total-schools', adminController.getTotalSchools);

// GET /api/admin/total-users
router.get('/total-users', adminController.getTotalUsers);

// GET /api/admin/users-per-school
router.get('/users-per-school', adminController.getUsersPerSchool);

// GET /api/admin/users — cursor-paginated user list with optional school filter
router.get('/users', getUsersRules, validate, adminController.getUsers);

export default router;
