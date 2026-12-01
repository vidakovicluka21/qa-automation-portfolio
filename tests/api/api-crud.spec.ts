import { test, expect } from '../../fixtures/api-fixtures';
import { newPostData } from '../../test-data/postData';
import type { NewPostPayload, Post } from '../../types/Post';

const updatedPostData: NewPostPayload = {
  title: 'Updated Playwright Title',
  body: 'This post was updated using PUT',
  userId: 1,
};

test('GET - should retrieve an existing post', async ({ postsApi }) => {
  const response = await postsApi.getPost(1);

  expect(response.status()).toBe(200);

  const responseBody = (await response.json()) as Post;

  expect(responseBody.id).toBe(1);
  expect(responseBody.userId).toBe(1);
  expect(responseBody.title).toBeDefined();
  expect(responseBody.body).toBeDefined();
});

test('POST - should create a new post', async ({ postsApi }) => {
  const response = await postsApi.createPost(newPostData);

  expect(response.status()).toBe(201);

  const responseBody = (await response.json()) as Post;

  expect(responseBody.title).toBe(newPostData.title);
  expect(responseBody.body).toBe(newPostData.body);
  expect(responseBody.userId).toBe(newPostData.userId);
  expect(responseBody.id).toBeDefined();
});

test('PUT - should update an existing post', async ({ postsApi }) => {
  const response = await postsApi.updatePost(1, updatedPostData);

  expect(response.status()).toBe(200);

  const responseBody = (await response.json()) as Post;

  expect(responseBody.id).toBe(1);
  expect(responseBody.title).toBe(updatedPostData.title);
  expect(responseBody.body).toBe(updatedPostData.body);
  expect(responseBody.userId).toBe(updatedPostData.userId);
});

test('DELETE - should delete an existing post', async ({ postsApi }) => {
  const response = await postsApi.deletePost(1);

  expect(response.status()).toBe(200);

  const responseBody = await response.json();

  expect(responseBody).toEqual({});
});
