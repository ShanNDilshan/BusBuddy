/**
 * Login Page
 * ──────────
 * Professional web layout adapted from BusBuddy mobile design.
 * - Split layout: left illustration panel + right login card
 * - School dropdown, email, password fields
 * - Client-side validation
 * - Loading/error states
 * - Dark mode compatible
 * - Responsive (stacks on small screens)
 */

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    EnvelopeIcon,
    LockClosedIcon,
    EyeIcon,
    EyeSlashIcon,
} from '@heroicons/react/24/outline';

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, location]);

    // No school selection needed for admins

    const validate = () => {
        const newErrors = {};
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        // school_id is now optional (especially for admins)
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        if (!validate()) return;

        setIsSubmitting(true);
        try {
            await login({
                email: formData.email.trim(),
                password: formData.password,
                school_id: null,
            });
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                'Login failed. Please check your credentials.';
            setApiError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    return (
        <div className="min-h-screen flex bg-background-light dark:bg-background-dark">
            {/* Left panel — illustration (hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 relative overflow-hidden">
                <div className="absolute inset-0">
                    {/* Decorative circles */}
                    <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-white/5" />
                    <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-white/5" />
                    <div className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full bg-white/5" />
                </div>
                <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
                    {/* Brand area */}
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm mb-6">
                            <span className="text-4xl font-extrabold text-white">B</span>
                        </div>
                        <h1 className="text-4xl xl:text-5xl font-extrabold text-white tracking-tight mb-3">
                            BUSBUDDY
                        </h1>
                        <p className="text-brand-100 text-lg max-w-md">
                            School Bus Management & Tracking Platform
                        </p>
                    </div>

                    {/* Bus illustration area */}
                    <div className="w-full max-w-lg mt-4">
                        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-3 h-3 rounded-full bg-accent-300" />
                                <div className="w-3 h-3 rounded-full bg-white/40" />
                                <div className="w-3 h-3 rounded-full bg-white/40" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-accent-300/30 flex items-center justify-center">
                                        <span className="text-accent-300 text-lg">🚌</span>
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">Real-time Tracking</p>
                                        <p className="text-brand-100/70 text-sm">Monitor all school buses live</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-accent-300/30 flex items-center justify-center">
                                        <span className="text-accent-300 text-lg">👥</span>
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">User Management</p>
                                        <p className="text-brand-100/70 text-sm">Manage students and parents</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-accent-300/30 flex items-center justify-center">
                                        <span className="text-accent-300 text-lg">🏫</span>
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold">School Analytics</p>
                                        <p className="text-brand-100/70 text-sm">Insights across all schools</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="text-brand-200/50 text-xs mt-8">
                        © {new Date().getFullYear()} BusBuddy. All rights reserved.
                    </p>
                </div>
            </div>

            {/* Right panel — login form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile brand header */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-400 mb-4">
                            <span className="text-2xl font-extrabold text-white">B</span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            BUSBUDDY
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Admin Dashboard</p>
                    </div>

                    {/* Login card */}
                    <div className="card-elevated p-8 sm:p-10">
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Welcome Back
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                Sign in to your admin account
                            </p>
                        </div>

                        {/* API Error */}
                        {apiError && (
                            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 animate-slide-up">
                                <p className="text-sm text-red-600 dark:text-red-400">{apiError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <EnvelopeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="admin@busbuddy.com"
                                        autoComplete="email"
                                        className={`input-field pl-11 ${errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : ''}`}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                                )}
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                    Password
                                </label>
                                <div className="relative">
                                    <LockClosedIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        className={`input-field pl-11 pr-11 ${errors.password ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : ''}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                    >
                                        {showPassword ? (
                                            <EyeSlashIcon className="w-5 h-5" />
                                        ) : (
                                            <EyeIcon className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="btn-primary w-full mt-2"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Signing in...
                                    </span>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>

                        {/* Security note */}
                        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
                            <p className="text-xs text-center text-slate-400 dark:text-slate-500">
                                🔒 Secured with JWT authentication. Admin access only.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
