import { test as base, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';

const test = base.extend<{ db: DatabaseSync }>({
  db: async ({}, use) => {
    const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: true });

    try {
      db.exec(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        name TEXT,
        role TEXT,
        active INTEGER
      );

      INSERT INTO users VALUES
        (1, 'Anna', 'admin', 1),
        (2, 'Mark', 'user', 1),
        (3, 'John', 'user', 0),
        (4, 'Sarah', 'admin', 1),
        (5, 'Peter', 'user', 0);

      CREATE TABLE orders (
        id INTEGER PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product TEXT,
        amount INTEGER NOT NULL CHECK (amount >= 0)
      );

      INSERT INTO orders VALUES
        (1, 1, 'Laptop', 1000),
        (2, 2, 'Mouse', 30),
        (3, 1, 'Monitor', 250),
        (4, 4, 'Keyboard', 80);
    `);

      await use(db);
    } finally {
      db.close();
    }
  },
});

test('Aggregates orders for every user, including users without orders', { tag: '@smoke' }, ({ db }) => {
  const result = db.prepare(`
    SELECT users.name, COUNT(orders.id) AS order_count, SUM(orders.amount) AS total_amount
    FROM users
    LEFT JOIN orders ON users.id = orders.user_id
    GROUP BY users.id, users.name
    ORDER BY users.id
  `).all();

  expect(result).toEqual([
    { name: 'Anna', order_count: 2, total_amount: 1250 },
    { name: 'Mark', order_count: 1, total_amount: 30 },
    { name: 'John', order_count: 0, total_amount: null },
    { name: 'Sarah', order_count: 1, total_amount: 80 },
    { name: 'Peter', order_count: 0, total_amount: null },
  ]);
});

test('Filters users by role and active status', ({ db }) => {
  const activeUsers = db.prepare(`
    SELECT id, name FROM users WHERE role = ? AND active = ?
  `).all('user', 1);

  expect(activeUsers).toEqual([{ id: 2, name: 'Mark' }]);
});

test('Stores a new order with the submitted values', ({ db }) => {
  const insert = db.prepare('INSERT INTO orders (user_id, product, amount) VALUES (?, ?, ?)');
  const { changes, lastInsertRowid } = insert.run(3, 'Webcam', 75);

  expect(changes).toBe(1);
  const order = db.prepare('SELECT user_id, product, amount FROM orders WHERE id = ?')
    .get(lastInsertRowid);
  expect(order).toEqual({ user_id: 3, product: 'Webcam', amount: 75 });
});

const invalidOrders = [
  { name: 'a missing user', userId: 99, amount: 75, error: 'FOREIGN KEY constraint failed' },
  { name: 'a negative amount', userId: 3, amount: -1, error: 'CHECK constraint failed' },
];

for (const { name, userId, amount, error } of invalidOrders) {
  test(`Rejects an order with ${name} without adding a row`, ({ db }) => {
    const insert = db.prepare('INSERT INTO orders (user_id, product, amount) VALUES (?, ?, ?)');

    expect(() => insert.run(userId, 'Webcam', amount)).toThrow(error);
    expect(db.prepare('SELECT COUNT(*) AS order_count FROM orders').get()).toEqual({ order_count: 4 });
  });
}
