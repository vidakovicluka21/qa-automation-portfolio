import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

// Educational local server used only by these RBAC demos.
const adminToken = 'Bearer admin-token';
const firstUserToken = 'Bearer user-token';
const secondUserToken = 'Bearer second-user-token';
const knownTokens = new Set([adminToken, firstUserToken, secondUserToken]);
const profiles = new Map([
  ['/users/1', { id: 1, ownerToken: firstUserToken }],
  ['/users/2', { id: 2, ownerToken: secondUserToken }],
]);

const server = createServer((req, res) => {
  const profile = profiles.get(req.url ?? '');
  if (req.method !== 'GET' || (req.url !== '/admin/users' && !profile)) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const token = req.headers.authorization;

  if (!token || !knownTokens.has(token)) {
    res.writeHead(401);
    res.end('Unauthorized');
    return;
  }

  if (token !== (profile?.ownerToken ?? adminToken)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (profile) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ id: profile.id }));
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
      Authorization: adminToken,
    },
  });

  expect(response.status()).toBe(200);
  expect(await response.text()).toBe('Access granted');
});

test('Regular user cannot access protected resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/admin/users`, {
    headers: {
      Authorization: firstUserToken,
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

test('Profile owner can read their own resource', async ({ request }) => {
  const response = await request.get(`${baseURL}/users/1`, {
    headers: { Authorization: firstUserToken },
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ id: 1 });
});

test('Another authenticated user cannot read the profile', async ({ request }) => {
  const response = await request.get(`${baseURL}/users/1`, {
    headers: { Authorization: secondUserToken },
  });

  expect(response.status()).toBe(403);
  expect(await response.text()).toBe('Forbidden');
});
