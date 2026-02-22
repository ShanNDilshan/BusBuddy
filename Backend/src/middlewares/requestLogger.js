/**
 * Request/Response Logger
 * -----------------------
 * Captures every API call with a correlation id, timings, and key context.
 * Logs both the start and completion of each request to aid tracing.
 */

import { randomUUID } from 'node:crypto';
import logger from '../config/logger.js';

export default function requestLogger(req, res, next) {
    const start = process.hrtime.bigint();
    const requestId = req.headers['x-request-id'] || randomUUID();

    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const startContext = {
        requestId,
        method: req.method,
        path: req.originalUrl,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        contentLength: req.headers['content-length'],
    };

    logger.info('Incoming request', startContext);

    const logCompletion = (event) => {
        const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
        const endContext = {
            requestId,
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
            contentLength: res.getHeader('content-length'),
            durationMs: Number(durationMs.toFixed(2)),
            userId: req.user?.userId,
            role: req.user?.role,
            event,
        };

        logger.info('Request completed', endContext);
    };

    res.on('finish', () => logCompletion('finish'));
    res.on('close', () => logCompletion('close'));

    next();
}
