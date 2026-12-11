# Database testing

## Objective

Check SQLite query results, inserts, and constraint enforcement against fixed seed data.

## Scope

A single spec uses Node.js `node:sqlite` (`DatabaseSync`). No file database is created. No external database server is required.

This is a local demonstration of query assertions. It does not validate Sauce Demo or JSONPlaceholder data.

## Test approach

Each test gets its own database through a test-scoped fixture. The fixture creates `users` and `orders`, seeds five users and four orders, and closes the connection in `finally`.

In Node.js 26.13.1, `PRAGMA foreign_keys` returned `1` for `new DatabaseSync(':memory:')`. The fixture now also enables foreign-key enforcement explicitly. An orphaned order exercises `REFERENCES users(id)` and a negative amount exercises the table's `CHECK` constraint.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Aggregate orders for every user | All five names, counts, and totals match exactly. Users without orders have count 0 and total null. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |
| Filter by role and active status | The active regular-user query returns only Mark. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |
| Insert order for John | One row changes and a query by generated ID returns the supplied user, product, and amount. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |
| Insert order referencing a missing user | Foreign-key error and four rows remain. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |
| Insert order with a negative amount | Check-constraint error and four rows remain. | [sql-validation.spec.ts](../tests/database/sql-validation.spec.ts) |

Seed data in the spec:

| User | Orders |
|---|---|
| Anna | Laptop 1000, Monitor 250 |
| Mark | Mouse 30 |
| John | none |
| Sarah | Keyboard 80 |
| Peter | none |

## Design decisions

- `:memory:` keeps the demo isolated from other tests and from the developer's disk.
- `LEFT JOIN` is the point of the example: an inner join would drop John and Peter.
- `SUM` of no rows is SQL `NULL`. The spec expects `null` in the JavaScript row, not `0`.
- The aggregate query uses `ORDER BY users.id` so the result can be compared with the full expected array.

## Implementation examples

```ts
const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: true });

try {
  db.exec(`/* create and seed users and orders */`);
  await use(db);
} finally {
  db.close();
}
```

The full statement is in the spec.

## Execution commands

```bash
npx playwright test tests/database/sql-validation.spec.ts --project=chromium
```

`npm test` repeats the same database checks in Firefox and WebKit projects. The specs use Node.js directly.

Use the verified Node.js version 26.13.1 or a compatible Node.js release with built-in `node:sqlite` support.

## Limitations

- The controlled schema covers inserts, reads, and two constraint failures. Updates, migrations, and concurrent writes are outside scope.

## Related source files

- [tests/database/sql-validation.spec.ts](../tests/database/sql-validation.spec.ts)
- [Test strategy](test-strategy.md)
