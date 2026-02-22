/**
 * Admin Controller
 * ────────────────
 * Transport layer for admin dashboard endpoints.
 * All endpoints require ADMIN role (enforced at the route level).
 */

import * as adminService from './admin.service.js';
import { sendSuccess } from '../../utils/response.js';

export async function getTotalSchools(_req, res, next) {
    try {
        const data = await adminService.getTotalSchools();
        return sendSuccess(res, data);
    } catch (err) {
        next(err);
    }
}

export async function getTotalUsers(_req, res, next) {
    try {
        const data = await adminService.getTotalUsers();
        return sendSuccess(res, data);
    } catch (err) {
        next(err);
    }
}

export async function getUsersPerSchool(_req, res, next) {
    try {
        const data = await adminService.getUsersPerSchool();
        return sendSuccess(res, data);
    } catch (err) {
        next(err);
    }
}

export async function getUsers(req, res, next) {
    try {
        const { cursor, limit, schoolId } = req.query;
        const data = await adminService.getUsers({ cursor, limit, schoolId });
        return sendSuccess(res, data);
    } catch (err) {
        next(err);
    }
}
