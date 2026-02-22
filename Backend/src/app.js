/**
 * Express Application Setup
 * ─────────────────────────
 * Configures all middleware, mounts feature module routes,
 * and sets up error handling.
 *
 * Middleware execution order matters:
 * 1. Security headers (helmet)
 * 2. CORS
 * 3. Body parsing (with size limit to prevent DoS)
 * 4. Cookie parsing
 * 5. General rate limiting
 * 6. Routes
 * 7. 404 handler
 * 8. Centralized error handler
 */

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import env from './config/env.js';
import errorHandler from './middlewares/errorHandler.js';
import { generalRateLimit } from './middlewares/rateLimiter.js';
import requestLogger from './middlewares/requestLogger.js';
import AppError from './utils/AppError.js';

// ── Route imports ──
import adminRoutes from './modules/admin/admin.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import schoolRoutes from './modules/school/school.routes.js';

const app = express();

// ── Security Headers ──
// helmet() sets ~15 HTTP headers to harden the app against common attacks
// (XSS, clickjacking, MIME sniffing, etc.)
app.use(helmet());

// ── Disable x-powered-by ──
// Prevents fingerprinting the server framework
app.disable('x-powered-by');

// ── Request Logging ──
app.use(requestLogger);

// ── CORS ──
// Whitelist-based origin with credentials support for cookies
// Supports any localhost port (Vite may use 5173, 5174, etc.) plus env-configured origin
app.use(
    cors({
        origin: function (origin, callback) {
            // Allow requests with no origin (like mobile apps or curl requests)
            if (!origin) return callback(null, true);
            // Allow any localhost origin (any port) for development
            if (/^http:\/\/localhost(:\d+)?$/.test(origin)) {
                return callback(null, true);
            }
            // Allow the explicitly configured origin (e.g. production domain)
            if (env.CORS_ORIGIN && origin === env.CORS_ORIGIN) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }),
);

// ── Body Parsing ──
// 10kb limit prevents large payload DoS attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// ── Cookie Parsing ──
app.use(cookieParser());

// ── General Rate Limiting ──
app.use(generalRateLimit);

// ── Health Check ──
app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Feature Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);
app.use('/api/admin', adminRoutes);

// ── 404 Handler ──
app.all('*', (req, _res, next) => {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404));
});

// ── Centralized Error Handler ──
app.use(errorHandler);

export default app;
