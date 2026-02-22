/**
 * Winston Logger
 * ──────────────
 * Structured logging with environment-aware formatting.
 * - Production: JSON format for log aggregation systems (ELK, Datadog, etc.)
 * - Development: Colorized simple format for developer readability
 *
 * Logs are written to console in all environments and additionally
 * to files in production for persistence and auditing.
 */

import { createLogger, format, transports } from 'winston';
import env from './env.js';

const { combine, timestamp, errors, json, colorize, simple } = format;

const isProduction = env.NODE_ENV === 'production';

const logger = createLogger({
    level: isProduction ? 'info' : 'debug',
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        isProduction ? json() : combine(colorize(), simple()),
    ),
    defaultMeta: { service: 'alitech-asi-api' },
    transports: [
        new transports.Console(),
        // Persist logs in production for auditing and troubleshooting
        ...(isProduction
            ? [
                new transports.File({ filename: 'logs/error.log', level: 'error', maxsize: 5242880, maxFiles: 5 }),
                new transports.File({ filename: 'logs/combined.log', maxsize: 5242880, maxFiles: 5 }),
            ]
            : []),
    ],
    // Do not exit on uncaught exceptions — let the process manager handle restarts
    exitOnError: false,
});

export default logger;
