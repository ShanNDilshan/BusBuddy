/**
 * Custom Application Error
 * ────────────────────────
 * Distinguishes operational errors (expected, e.g. validation failures)
 * from programming errors (unexpected bugs).
 *
 * The error handler middleware uses `isOperational` to decide whether
 * to expose the error message to the client or mask it with a generic 500.
 */

export default class AppError extends Error {
    /**
     * @param {string} message - Human-readable error description
     * @param {number} statusCode - HTTP status code
     */
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;

        // Capture the stack trace excluding the constructor call itself
        Error.captureStackTrace(this, this.constructor);
    }
}
