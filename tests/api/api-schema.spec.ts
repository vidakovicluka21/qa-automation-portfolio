import { test, expect } from '../../fixtures/api-fixtures';
import type { Post } from '../../types/Post';
import type { User } from '../../types/User';

test('GET post matches expected structure', async ({ request }) => {
  const response = await request.get('/posts/1');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);

  const responseBody = (await response.json()) as Post;

  expect(responseBody).toMatchObject({
    id: 1,
    title: expect.any(String),
    body: expect.any(String),
    userId: expect.any(Number),
  });
});

for (const id of [1, 10]) {
  test(`GET - user ${id} matches the JSON structure at the valid boundary`, async ({ request }) => {
    const response = await request.get(`/users/${id}`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);

    const responseBody = (await response.json()) as User;

    expect(responseBody).toMatchObject({
      id,
      name: expect.stringMatching(/\S/),
      username: expect.stringMatching(/\S/),
      email: expect.stringMatching(/^[^\s@]+@[^\s@]+$/),
      address: {
        street: expect.stringMatching(/\S/),
        city: expect.stringMatching(/\S/),
        zipcode: expect.stringMatching(/\S/),
      },
      company: {
        name: expect.stringMatching(/\S/),
      },
    });
  });
}
