'use strict';

// A small typed error so route handlers can signal an HTTP status and an
// optional list of field-level validation details.
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    if (details) this.details = details;
  }
}

module.exports = { ApiError };
