'use strict';

// Populates the database with a few sample products. Safe to run repeatedly.
const db = require('./db');

const samples = [
  { name: 'Wireless Mouse', description: 'Ergonomic 2.4GHz wireless mouse', price: 24.99, quantity: 150 },
  { name: 'Mechanical Keyboard', description: 'RGB backlit, brown switches', price: 79.5, quantity: 60 },
  { name: 'USB-C Hub', description: '7-in-1 hub with HDMI and card reader', price: 39.0, quantity: 200 },
];

const insert = db.prepare(
  `INSERT INTO products (name, description, price, quantity)
   VALUES (@name, @description, @price, @quantity)`
);

const insertMany = db.transaction((rows) => {
  for (const row of rows) insert.run(row);
});

insertMany(samples);
console.log(`Seeded ${samples.length} products.`);
