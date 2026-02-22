/**
 * School Controller
 * ─────────────────
 * Transport layer for school endpoints.
 * Delegates to service, formats response.
 */

import * as schoolService from './school.service.js';
import { sendSuccess } from '../../utils/response.js';

export async function getSchools(_req, res, next) {
    try {
        const schools = await schoolService.getAllSchools();
        return sendSuccess(res, schools);
    } catch (err) {
        next(err);
    }
}

export async function getSchoolsMap(_req, res, next) {
    try {
        const schools = await schoolService.getSchoolsMap();
        return sendSuccess(res, schools);
    } catch (err) {
        next(err);
    }
}
