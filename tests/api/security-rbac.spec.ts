import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

// Educational local server used only by these RBAC demos.
const server = createServer((req, res) => {
  if (req.method !== 'GET' || req.url !== '/admin/users') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const token = req.headers.authorization;

  if (token !== 'Bearer admin-token' && token !== 'Bearer user-token') {
    res.writeHead(401);
    res.end('Unauthorized');
    return;
  }

  if (token !== 'Bearer admin-token') {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  res.writeHead(200);
  res.end('Access granted');
});

let baseURL: string;

test.beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address() as AddressInfo;
  baseURL = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

test('Admin can access protected resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/admin/users`, {
    headers: {
      Authorization: 'Bearer admin-token',
    },
  });

  expect(response.status()).toBe(200);
  expect(await response.text()).toBe('Access granted');
});

test('Regular user cannot access protected resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/admin/users`, {
    headers: {
      Authorization: 'Bearer user-token',
    },
  });

  expect(response.status()).toBe(403);
  expect(await response.text()).toBe('Forbidden');
});

test('Unauthenticated user cannot access protected resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/admin/users`);

  expect(response.status()).toBe(401);
  expect(await response.text()).toBe('Unauthorized');
});

test('Invalid token cannot access protected resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/admin/users`, {
    headers: {
      Authorization: 'Bearer invalid-token',
    },
  });

  expect(response.status()).toBe(401);
  expect(await response.text()).toBe('Unauthorized');
});
