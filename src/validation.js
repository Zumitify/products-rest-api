'use strict';

const { ApiError } = require('./errors');

// Validate and normalize a product payload.
//
// `partial` = true is used for PATCH, where only the provided fields are
// validated and only those fields are returned for updating.
function validateProduct(body, { partial = false } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object.');
  }

  const errors = [];
  const out = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  // name: required string, non-empty, <= 200 chars
  if (has('name') || !partial) {
    const { name } = body;
    if (typeof name !== 'string' || name.trim() === '') {
      errors.push({ field: 'name', message: 'name is required and must be a non-empty string.' });
    } else if (name.trim().length > 200) {
      errors.push({ field: 'name', message: 'name must be at most 200 characters.' });
    } else {
      out.name = name.trim();
    }
  }

  // description: optional string, <= 2000 chars
  if (has('description')) {
    const { description } = body;
    if (typeof description !== 'string') {
      errors.push({ field: 'description', message: 'description must be a string.' });
    } else if (description.length > 2000) {
      errors.push({ field: 'description', message: 'description must be at most 2000 characters.' });
    } else {
      out.description = description;
    }
  } else if (!partial) {
    out.description = '';
  }

  // price: required number, >= 0
  if (has('price') || !partial) {
    const { price } = body;
    if (typeof price !== 'number' || !Number.isFinite(price)) {
      errors.push({ field: 'price', message: 'price is required and must be a number.' });
    } else if (price < 0) {
      errors.push({ field: 'price', message: 'price must be greater than or equal to 0.' });
    } else {
      out.price = price;
    }
  }

  // quantity: optional integer, >= 0 (defaults to 0 on create)
  if (has('quantity')) {
    const { quantity } = body;
    if (typeof quantity !== 'number' || !Number.isInteger(quantity)) {
      errors.push({ field: 'quantity', message: 'quantity must be an integer.' });
    } else if (quantity < 0) {
      errors.push({ field: 'quantity', message: 'quantity must be greater than or equal to 0.' });
    } else {
      out.quantity = quantity;
    }
  } else if (!partial) {
    out.quantity = 0;
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed.', errors);
  }

  // For PATCH, ensure at least one updatable field was provided.
  if (partial && Object.keys(out).length === 0) {
    throw new ApiError(400, 'No valid fields provided to update.');
  }

  return out;
}

// Parse and validate an :id route parameter as a positive integer.
function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'id must be a positive integer.');
  }
  return id;
}

module.exports = { validateProduct, parseId };
