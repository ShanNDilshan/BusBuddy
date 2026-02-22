/**
 * Uniform Response Helpers
 * ────────────────────────
 * Every response from the API follows the same shape:
 *   { success: boolean, message: string, data: any }
 *
 * This consistency simplifies frontend parsing and makes
 * error handling predictable across all endpoints.
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {*} data - Payload to return
 * @param {number} [statusCode=200]
 * @param {string} [message='Success']
 */
export function sendSuccess(res, data = null, statusCode = 200, message = 'Success') {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
}

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {string} message - Error description
 * @param {number} [statusCode=500]
 * @param {*} [errors=null] - Optional field-level errors
 */
export function sendError(res, message = 'Internal Server Error', statusCode = 500, errors = null) {
    const body = {
        success: false,
        message,
    };

    if (errors) {
        body.errors = errors;
    }

    return res.status(statusCode).json(body);
}
