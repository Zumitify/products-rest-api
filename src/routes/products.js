'use strict';

const express = require('express');
const db = require('../db');
const { ApiError } = require('../errors');
const { validateProduct, parseId } = require('../validation');

const router = express.Router();

// Prepared statements (compiled once, reused for every request).
const statements = {
  insert: db.prepare(
    `INSERT INTO products (name, description, price, quantity)
     VALUES (@name, @description, @price, @quantity)`
  ),
  getById: db.prepare('SELECT * FROM products WHERE id = ?'),
  list: db.prepare('SELECT * FROM products ORDER BY id LIMIT ? OFFSET ?'),
  count: db.prepare('SELECT COUNT(*) AS total FROM products'),
  remove: db.prepare('DELETE FROM products WHERE id = ?'),
};

function getProductOr404(id) {
  const product = statements.getById.get(id);
  if (!product) {
    throw new ApiError(404, `Product with id ${id} not found.`);
  }
  return product;
}

// CREATE — POST /api/products
router.post('/', (req, res) => {
  const data = validateProduct(req.body);
  const info = statements.insert.run(data);
  const created = statements.getById.get(info.lastInsertRowid);
  res.status(201).json(created);
});

// READ (list) — GET /api/products?limit=&offset=
router.get('/', (req, res) => {
  let limit = req.query.limit === undefined ? 50 : Number(req.query.limit);
  let offset = req.query.offset === undefined ? 0 : Number(req.query.offset);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new ApiError(400, 'limit must be an integer between 1 and 100.');
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw new ApiError(400, 'offset must be a non-negative integer.');
  }

  const items = statements.list.all(limit, offset);
  const { total } = statements.count.get();
  res.json({ total, limit, offset, items });
});

// READ (single) — GET /api/products/:id
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  res.json(getProductOr404(id));
});

// UPDATE (full replace) — PUT /api/products/:id
router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  getProductOr404(id);

  const data = validateProduct(req.body);
  db.prepare(
    `UPDATE products
     SET name = @name, description = @description, price = @price,
         quantity = @quantity, updated_at = datetime('now')
     WHERE id = @id`
  ).run({ ...data, id });

  res.json(statements.getById.get(id));
});

// UPDATE (partial) — PATCH /api/products/:id
router.patch('/:id', (req, res) => {
  const id = parseId(req.params.id);
  getProductOr404(id);

  const data = validateProduct(req.body, { partial: true });
  const fields = Object.keys(data);
  const setClause = fields.map((f) => `${f} = @${f}`).join(', ');

  db.prepare(
    `UPDATE products SET ${setClause}, updated_at = datetime('now') WHERE id = @id`
  ).run({ ...data, id });

  res.json(statements.getById.get(id));
});

// DELETE — DELETE /api/products/:id
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const info = statements.remove.run(id);
  if (info.changes === 0) {
    throw new ApiError(404, `Product with id ${id} not found.`);
  }
  res.status(204).send();
});

module.exports = router;
