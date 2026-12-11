import { test, expect } from '../../fixtures/api-fixtures';
import type { Post } from '../../types/Post';

const additionalPostIds = [3, 10];

for (const postId of additionalPostIds) {
  test(`GET - should return post ${postId}`, async ({ postsApi }) => {
    const response = await postsApi.getPost(postId);

    expect(response.status()).toBe(200);

    const responseBody = (await response.json()) as Post;

    expect(responseBody.id).toBe(postId);
  });
}

const boundaryPostIds = [1, 2, 99, 100];

for (const id of boundaryPostIds) {
  test(`GET - post ${id} returns a JSON post at the valid boundary`, async ({ postsApi }) => {
    const response = await postsApi.getPost(id);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^application\/json(?:;|$)/i);

    expect(await response.json()).toMatchObject({
      id,
      userId: expect.any(Number),
      title: expect.stringMatching(/\S/),
      body: expect.stringMatching(/\S/),
    });
  });
}
