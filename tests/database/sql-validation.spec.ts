import { test, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';

test('Should include users without orders in database results', async () => {
  const db = new DatabaseSync(':memory:');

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
        amount INTEGER
      );

      INSERT INTO orders VALUES
        (1, 1, 'Laptop', 1000),
        (2, 2, 'Mouse', 30),
        (3, 1, 'Monitor', 250),
        (4, 4, 'Keyboard', 80);
    `);

    const result = db
      .prepare(
        `
      SELECT
        users.name,
        COUNT(orders.id) AS order_count,
        SUM(orders.amount) AS total_amount
      FROM users
      LEFT JOIN orders ON users.id = orders.user_id
      GROUP BY users.id, users.name
    `
      )
      .all();

    expect(result).toHaveLength(5);
    expect(result).toEqual(
      expect.arrayContaining([
        { name: 'Anna', order_count: 2, total_amount: 1250 },
        { name: 'John', order_count: 0, total_amount: null },
        { name: 'Peter', order_count: 0, total_amount: null },
      ])
    );
  } finally {
    db.close();
  }
});
