/**
 * School Routes
 * ─────────────
 * Public endpoints — no authentication required.
 * These provide school data for registration dropdowns and map views.
 */

import { Router } from 'express';
import * as schoolController from './school.controller.js';

const router = Router();

// GET /api/schools — List all schools
router.get('/', schoolController.getSchools);

// GET /api/schools/map — Schools with user counts for map overlay
router.get('/map', schoolController.getSchoolsMap);

export default router;
