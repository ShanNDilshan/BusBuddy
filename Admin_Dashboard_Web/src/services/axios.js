/**
 * Axios Instance
 * ──────────────
 * Configured with:
 * - baseURL from VITE_API_URL (uses relative URLs in dev since Vite proxies)
 * - withCredentials for HttpOnly cookie handling
 * - Request interceptor: attaches in-memory access token
 * - Response interceptor: auto-refreshes on 401, retries original request
 * - If refresh fails → force logout
 */

import axios from 'axios';

// ── Token management callbacks (wired by AuthContext) ──
let getAccessTokenFn = () => null;
let forceLogoutFn = () => { };

export function setTokenGetterAndLogout(getter, logout) {
    getAccessTokenFn = getter;
    forceLogoutFn = logout;
}

// ── Create Axios instance ──
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Request Interceptor: Attach access token ──
api.interceptors.request.use(
    (config) => {
        const token = getAccessTokenFn();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// ── Response Interceptor: Auto-refresh on 401 ──
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Skip refresh for auth endpoints to avoid infinite loops
        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes('/auth/refresh') &&
            !originalRequest.url?.includes('/auth/login')
        ) {
            if (isRefreshing) {
                // Queue the request while another refresh is in progress
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return api(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL || ''}/api/auth/refresh`,
                    {},
                    { withCredentials: true },
                );

                const { accessToken } = response.data.data;

                // Update stored token via callback
                if (window.__setAccessToken) {
                    window.__setAccessToken(accessToken);
                }

                processQueue(null, accessToken);

                // Retry the original request
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                forceLogoutFn();
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    },
);

export default api;
