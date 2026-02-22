/**
 * AuthContext
 * ───────────
 * Provides authentication state and methods to the entire app.
 *
 * Security decisions:
 * - Access token stored ONLY in React state (never localStorage)
 * - Refresh token handled automatically via HttpOnly cookie by the backend
 * - On login, role is verified: only ADMIN can access the dashboard
 * - Force logout clears all state and redirects to login
 */

import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { loginAdmin, logoutUser, refreshToken } from '../api/authApi';
import { setTokenGetterAndLogout } from '../../../services/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const tokenRef = useRef(null);

    // Keep ref in sync with state for synchronous access in interceptors
    useEffect(() => {
        tokenRef.current = accessToken;
    }, [accessToken]);

    // Expose setAccessToken globally for the interceptor to update after refresh
    useEffect(() => {
        window.__setAccessToken = (token) => {
            setAccessToken(token);
            tokenRef.current = token;
        };
        return () => {
            delete window.__setAccessToken;
        };
    }, []);

    const forceLogout = useCallback(() => {
        setUser(null);
        setAccessToken(null);
        tokenRef.current = null;
    }, []);

    // Wire up the axios interceptor callbacks
    useEffect(() => {
        setTokenGetterAndLogout(() => tokenRef.current, forceLogout);
    }, [forceLogout]);

    // Attempt silent refresh on app load
    useEffect(() => {
        let cancelled = false;

        async function tryRefresh() {
            try {
                const data = await refreshToken();
                if (!cancelled) {
                    const newToken = data.data.accessToken;
                    setAccessToken(newToken);
                    tokenRef.current = newToken;

                    // We need the user info — decode from token or refetch
                    // For now, we'll set a minimal user from the token
                    // The backend returns user info on login, not refresh
                    // So we store user in sessionStorage (not the token, just user metadata)
                    const storedUser = sessionStorage.getItem('bb_user');
                    if (storedUser) {
                        const parsedUser = JSON.parse(storedUser);
                        if (parsedUser.role === 'ADMIN') {
                            setUser(parsedUser);
                        }
                    }
                }
            } catch {
                // No valid session — user needs to log in
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }

        tryRefresh();
        return () => { cancelled = true; };
    }, []);

    const login = useCallback(async ({ email, password, school_id }) => {
        const response = await loginAdmin({ email, password, school_id });
        const { user: userData, accessToken: token } = response.data;

        // Security: verify role is ADMIN
        if (userData.role !== 'ADMIN') {
            throw new Error('Access denied. Only administrators can access this dashboard.');
        }

        setUser(userData);
        setAccessToken(token);
        tokenRef.current = token;

        // Store user metadata (NOT the token) for session recovery
        sessionStorage.setItem('bb_user', JSON.stringify(userData));

        return userData;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } catch {
            // Logout API might fail if token is already expired — that's OK
        } finally {
            setUser(null);
            setAccessToken(null);
            tokenRef.current = null;
            sessionStorage.removeItem('bb_user');
        }
    }, []);

    const value = {
        user,
        isAuthenticated: !!user && !!accessToken,
        isAdmin: user?.role === 'ADMIN',
        isLoading,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
