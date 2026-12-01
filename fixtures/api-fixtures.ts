import { test as base, expect } from '@playwright/test';
import { PostsApi } from '../api/PostsApi';

type ApiFixtures = {
  postsApi: PostsApi;
};

export const test = base.extend<ApiFixtures>({
  // Route API calls to API_BASE_URL instead of the UI baseURL from config.
  request: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: process.env.API_BASE_URL,
    });
    await use(apiContext);
    await apiContext.dispose();
  },

  postsApi: async ({ request }, use) => {
    const postsApi = new PostsApi(request);
    await use(postsApi);
  },
});

export { expect };
