import { test, expect } from '../../fixtures/api-fixtures';

for (const id of [0, 101, 999999]) {
  test(`GET - returns a JSON 404 for missing post ${id}`, async ({ postsApi }) => {
    const response = await postsApi.getPost(id);

    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);
    expect(await response.json()).toEqual({});
  });
}

for (const id of [0, 11]) {
  test(`GET - returns a JSON 404 outside the user range at ${id}`, async ({ request }) => {
    const response = await request.get(`/users/${id}`);

    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);
    expect(await response.json()).toEqual({});
  });
}

test('PATCH - invalid endpoint should return 404', async ({ request }) => {
  const response = await request.patch('/invalid-endpoint', {
    data: { title: 'Test' },
  });

  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);
  expect(await response.json()).toEqual({});
});
