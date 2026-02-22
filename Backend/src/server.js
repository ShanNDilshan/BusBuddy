/**
 * HTTP Server Entry Point
 * ───────────────────────
 * Starts the Express server and implements graceful shutdown.
 *
 * Graceful shutdown sequence:
 * 1. Stop accepting new connections
 * 2. Wait for in-flight requests to complete
 * 3. Close the database pool (drain connections)
 * 4. Exit the process
 *
 * This prevents data corruption and ensures all responses are sent
 * before the process terminates (important for Docker, Kubernetes, etc.)
 */

import app from './app.js';
import env from './config/env.js';
import logger from './config/logger.js';
import pool from './database/pool.js';

const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server listening on port ${env.PORT} [${env.NODE_ENV}]`);
});

// ── Graceful Shutdown ──

async function gracefulShutdown(signal) {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    // 1. Stop accepting new connections
    server.close(async () => {
        logger.info('HTTP server closed — no longer accepting connections.');

        try {
            // 2. Drain the database connection pool
            await pool.end();
            logger.info('Database pool drained.');
        } catch (err) {
            logger.error('Error draining database pool', { error: err.message });
        }

        // 3. Exit cleanly
        logger.info('Graceful shutdown complete.');
        process.exit(0);
    });

    // Force exit if graceful shutdown takes too long (10 seconds)
    setTimeout(() => {
        logger.error('Graceful shutdown timed out — forcing exit.');
        process.exit(1);
    }, 10_000);
}

// Listen for termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// ── Unhandled Error Safety Nets ──

process.on('uncaughtException', (err) => {
    logger.error('UNCAUGHT EXCEPTION — shutting down', {
        error: err.message,
        stack: err.stack,
    });
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    logger.error('UNHANDLED REJECTION — shutting down', {
        reason: reason instanceof Error ? reason.message : reason,
    });
    process.exit(1);
});
