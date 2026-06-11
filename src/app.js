'use strict';

const express = require('express');
const productsRouter = require('./routes/products');
const { ApiError } = require('./errors');

const app = express();

// Parse JSON request bodies.
app.use(express.json());

// Health check.
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Root: tiny self-describing index of available endpoints.
app.get('/', (req, res) => {
  res.json({
    name: 'Products REST API',
    endpoints: {
      'GET /health': 'Health check',
      'GET /api/products': 'List products (query: limit, offset)',
      'POST /api/products': 'Create a product',
      'GET /api/products/:id': 'Get a single product',
      'PUT /api/products/:id': 'Replace a product',
      'PATCH /api/products/:id': 'Partially update a product',
      'DELETE /api/products/:id': 'Delete a product',
    },
  });
});

app.use('/api/products', productsRouter);

// 404 handler for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.path}` } });
});

// Centralized error handler. Must have four arguments for Express to treat it
// as an error-handling middleware.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Malformed JSON from express.json().
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Invalid JSON in request body.' } });
  }

  if (err instanceof ApiError) {
    const body = { error: { message: err.message } };
    if (err.details) body.error.details = err.details;
    return res.status(err.status).json(body);
  }

  // SQLite constraint violations surface as a 409 rather than a 500.
  if (err.code && String(err.code).startsWith('SQLITE_CONSTRAINT')) {
    return res.status(409).json({ error: { message: 'Database constraint violation.', detail: err.message } });
  }

  // Anything else is an unexpected server error.
  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error.' } });
});

module.exports = app;
