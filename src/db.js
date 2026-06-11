'use strict';

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('./config');

// Ensure the directory for a file-based database exists before opening it.
if (config.dbPath !== ':memory:') {
  const dir = path.dirname(path.resolve(config.dbPath));
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(config.dbPath);

// Pragmas for sane defaults: enforce foreign keys and use WAL for better
// concurrency on file-based databases.
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Data model: a "product" with at least three fields.
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    price       REAL    NOT NULL,
    quantity    INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;
