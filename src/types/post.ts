export type Comment = {
  id: number;
  postId: number;
  author: string;
  email: string | null;
  content: string;
  approved: boolean;
  parentId: number | null;
  createdAt: string;
  replies?: Comment[];
};

export type CommentListResponse = {
  total: number;
  page: number;
  pageSize: number;
  items: Comment[];
};

export type ListCommentQuery = {
  postId?: number;
  approved?: boolean;
  page?: number;
  pageSize?: number;
};

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  published: boolean;
  viewCount: number;
  wordCount: number;
  tags: string[];
  category: string | null;
  categoryId: number | null;
  date: string;
  createdAt: string;
  updatedAt: string;
  comments?: Comment[];
  _count?: { comments: number };
};

export type PostListResponse = {
  total: number;
  page: number;
  pageSize: number;
  items: Post[];
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { posts: number };
};

export type Stats = {
  posts: number;
  categories: number;
  tags: number;
  totalPosts: number;
  publishedPosts: number;
  totalCategories: number;
  totalComments: number;
  totalPageViews: number;
  viewsLast7Days: number;
  topPosts: Array<{ id: number; slug: string; title: string; viewCount: number }>;
};

export type ListPostQuery = {
  page?: number;
  pageSize?: number;
  category?: string;
  tag?: string;
  keyword?: string;
  published?: boolean;
};
