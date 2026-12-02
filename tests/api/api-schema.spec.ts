import { test, expect } from '../../fixtures/api-fixtures';
import type { Post } from '../../types/Post';
import type { User } from '../../types/User';

test('GET post matches expected structure', async ({ request }) => {
  const response = await request.get('/posts/1');

  expect(response.status()).toBe(200);

  const responseBody = (await response.json()) as Post;

  expect(responseBody).toMatchObject({
    id: 1,
    title: expect.any(String),
    body: expect.any(String),
    userId: expect.any(Number),
  });
});

test('GET user matches expected structure', async ({ request }) => {
  const response = await request.get('/users/1');

  expect(response.status()).toBe(200);

  const responseBody = (await response.json()) as User;

  expect(responseBody).toMatchObject({
    id: 1,
    name: expect.any(String),
    username: expect.any(String),
    email: expect.any(String),
    address: {
      street: expect.any(String),
      city: expect.any(String),
      zipcode: expect.any(String),
    },
    company: {
      name: expect.any(String),
    },
  });
});
