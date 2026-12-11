// An error we throw on purpose, with the HTTP status the client should get.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details; // optional: per-field validation problems
  }
}

// Lets async route handlers throw; the error is forwarded to the central error handler.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
