/**
 * Map API
 * ───────
 * API for fetching school data for the map view.
 */

import api from '../../../services/axios';

export async function getSchoolsMap(signal) {
    const response = await api.get('/api/schools/map', { signal });
    return response.data;
}
