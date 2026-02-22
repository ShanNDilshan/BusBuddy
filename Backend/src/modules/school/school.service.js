/**
 * School Service
 * ──────────────
 * Business logic layer for school operations.
 * Currently thin — delegates directly to repository.
 * Exists to maintain consistent layered architecture
 * and provide a natural place for future business rules.
 */

import * as schoolRepo from './school.repository.js';

/**
 * Get all schools.
 * @returns {Promise<object[]>}
 */
export async function getAllSchools() {
    return schoolRepo.findAll();
}

/**
 * Get all schools with user counts for map display.
 * @returns {Promise<object[]>}
 */
export async function getSchoolsMap() {
    return schoolRepo.findAllWithUserCount();
}
