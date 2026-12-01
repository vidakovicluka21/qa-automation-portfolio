export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export type NewPostPayload = Omit<Post, 'id'>;
