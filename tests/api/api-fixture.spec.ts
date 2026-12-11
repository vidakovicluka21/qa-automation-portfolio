import { test, expect } from '../../fixtures/api-fixtures';
import type { Post } from '../../types/Post';

test('GET post using custom API fixture', { tag: '@smoke' }, async ({ postsApi }) => {
  const response = await postsApi.getPost(1);

  expect(response.status()).toBe(200);

  const responseBody = (await response.json()) as Post;
  expect(responseBody.id).toBe(1);
  expect(responseBody.userId).toBe(1);
  expect(responseBody.title).toBeTruthy();
  expect(responseBody.body).toBeDefined();
});
