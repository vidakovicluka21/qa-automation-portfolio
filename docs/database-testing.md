# Database testing

## Objective

Check a SQL query against fixed seed data in an in-memory SQLite database, including users who have no orders.

## Scope

A single spec uses Node.js `node:sqlite` (`DatabaseSync`). No file database is created. No external database server is required.

This is a local demonstration of query assertions. It does not validate Sauce Demo or JSONPlaceholder data.

## Test approach

The test creates `users` and `orders`, inserts five users and four orders, runs a `LEFT JOIN` with `COUNT` and `SUM`, and compares rows. `db.close()` is in a `finally` block, so a failed assertion still closes the connection.

`orders.user_id` is declared with `REFERENCES users(id)`. In the verified Node.js 26.13.1 runtime, `PRAGMA foreign_keys` returns `1` for `new DatabaseSync(':memory:')`, so foreign-key enforcement is enabled. The spec uses valid references in its seed data and does not explicitly test referential integrity violations.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Users with and without orders | Five rows. Anna has `order_count` 2 and `total_amount` 1250. John and Peter have `order_count` 0 and `total_amount` null. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |

Seed data in the spec:

| User | Orders |
|---|---|
| Anna | Laptop 1000, Monitor 250 |
| Mark | Mouse 30 |
| John | none |
| Sarah | Keyboard 80 |
| Peter | none |

The assertion checks the total row count with `toHaveLength(5)` and explicitly matches Anna, John, and Peter with `arrayContaining`. Mark and Sarah are in the seed data, and their individual rows are outside the explicit assertions.

## Design decisions

- `:memory:` keeps the demo isolated from other tests and from the developer's disk.
- `LEFT JOIN` is the point of the example: an inner join would drop John and Peter.
- `SUM` of no rows is SQL `NULL`. The spec expects `null` in the JavaScript row, not `0`.
- The connection is opened before `try`. `finally` closes it when `exec` or an assertion throws. A throw from the `DatabaseSync` constructor would happen before `try`, and there would be no connection to close.

## Implementation examples

```ts
const db = new DatabaseSync(':memory:');

try {
  db.exec(`/* create users and orders, then insert the seed */`);
  const result = db.prepare(`/* left join, group by user */`).all();
  expect(result).toHaveLength(5);
} finally {
  db.close();
}
```

The full statement is in the spec.

## Execution commands

```bash
npx playwright test tests/database/sql-validation.spec.ts --project=chromium
```

`npm test` also runs this file on Firefox and WebKit. The test never opens a browser. The extra projects repeat the same query.

Use the verified Node.js version 26.13.1 or a compatible Node.js release with built-in `node:sqlite` support.

## Limitations

- One query, one connection, no update or insert assertion after the seed.
- Mark's and Sarah's aggregates are not explicit expectations.
- Filtering by role or active flag is not covered.
- Results do not describe a production schema.

## Related source files

- [tests/database/sql-validation.spec.ts](../tests/database/sql-validation.spec.ts)
- [Test strategy](test-strategy.md)
