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

const testCases = [
  { id: 0, expectedStatus: 404 },
  { id: 1, expectedStatus: 200 },
  { id: 2, expectedStatus: 200 },
  { id: 99, expectedStatus: 200 },
  { id: 100, expectedStatus: 200 },
  { id: 101, expectedStatus: 404 },
];

for (const testCase of testCases) {
  test(`GET - post ${testCase.id} should return ${testCase.expectedStatus}`, async ({ postsApi }) => {
    const response = await postsApi.getPost(testCase.id);

    expect(response.status()).toBe(testCase.expectedStatus);

    const responseBody = await response.json();

    if (testCase.expectedStatus === 200) {
      const post = responseBody as Post;
      expect(post.id).toBe(testCase.id);
      expect(post.title).toBeTruthy();
      expect(post.body).toBeTruthy();
    } else {
      expect(responseBody).toEqual({});
    }
  });
}
