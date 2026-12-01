import { type APIRequestContext, type APIResponse } from '@playwright/test';
import type { NewPostPayload } from '../types/Post';

export class PostsApi {
  constructor(private request: APIRequestContext) {}

  async getPost(id: number): Promise<APIResponse> {
    return this.request.get(`/posts/${id}`);
  }

  async createPost(payload: NewPostPayload): Promise<APIResponse> {
    return this.request.post('/posts', {
      data: payload,
    });
  }

  async updatePost(id: number, payload: NewPostPayload): Promise<APIResponse> {
    return this.request.put(`/posts/${id}`, {
      data: {
        id,
        ...payload,
      },
    });
  }

  async deletePost(id: number): Promise<APIResponse> {
    return this.request.delete(`/posts/${id}`);
  }
}
