import type {
  Post,
  PostListResponse,
  Category,
  Stats,
  ListPostQuery,
  Comment,
  CommentListResponse,
  ListCommentQuery,
} from "../types/post";

const BASE = (import.meta.env.VITE_API_BASE ?? "http://localhost:4000").replace(/\/$/, "");
const TOKEN_KEY = "wumi_admin_token";

export class ApiError extends Error {
  status: number;
  code: number;
  constructor(status: number, code: number, message: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = "ApiError";
  }
}

export const authStore = {
  get token() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token: string | null) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
    for (const cb of subscribers) cb(token);
  },
  subscribe(cb: (t: string | null) => void) {
    subscribers.add(cb);
    return () => { subscribers.delete(cb); };
  },
};
const subscribers = new Set<(t: string | null) => void>();

type Envelope<T> = { code: number; message: string; data: T | null };

type RequestOpts = RequestInit & { auth?: boolean };

async function request<T>(path: string, init: RequestOpts = {}): Promise<T> {
  const url = `${BASE}${path}`;
  const headers = new Headers(init.headers ?? {});
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  const token = authStore.token;
  if (token && init.auth !== false) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...init, headers });
  } catch (e) {
    throw new ApiError(0, 0, `network error: ${(e as Error).message}`);
  }

  let body: Envelope<T> | null = null;
  try { body = (await res.json()) as Envelope<T>; } catch {}

  if (res.status === 401) {
    authStore.set(null);
    throw new ApiError(401, 401, body?.message ?? "unauthorized");
  }

  if (!res.ok || (body && body.code !== 0)) {
    throw new ApiError(
      res.status,
      body?.code ?? res.status,
      body?.message ?? res.statusText ?? "request failed",
    );
  }

  return (body?.data ?? null) as T;
}

function qs(params: Record<string, unknown>): string {
  const pairs: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    pairs.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  }
  return pairs.length ? `?${pairs.join("&")}` : "";
}

export type PostInput = {
  slug: string;
  title: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  published?: boolean;
  tags?: string[];
  categoryId?: number;
  wordCount?: number;
};

export const api = {
  listPosts: (q: ListPostQuery = {}) =>
    request<PostListResponse>(`/api/posts${qs(q as Record<string, unknown>)}`),
  getPost: (slug: string) => request<Post>(`/api/posts/${encodeURIComponent(slug)}`),
  listDates: () => request<string[]>(`/api/posts/dates`),
  listTags: () => request<string[]>(`/api/tags`),
  listCategories: () => request<Category[]>(`/api/categories`),
  summary: () => request<Stats>(`/api/stats/summary`),

  login: (username: string, password: string) =>
    request<{ token: string; user: { username: string } }>(`/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ username, password }),
      auth: false,
    }),
  me: () => request<{ user: { username: string } }>(`/api/auth/me`),

  createPost: (input: PostInput) =>
    request<Post>(`/api/posts`, { method: "POST", body: JSON.stringify(input) }),
  updatePost: (id: number, input: Partial<PostInput>) =>
    request<Post>(`/api/posts/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  deletePost: (id: number) =>
    request<{ id: number }>(`/api/posts/${id}`, { method: "DELETE" }),

  listComments: (q: ListCommentQuery = {}) =>
    request<CommentListResponse>(`/api/comments${qs(q as Record<string, unknown>)}`),
  createComment: (input: CommentInput) =>
    request<Comment>(`/api/comments`, { method: "POST", body: JSON.stringify(input), auth: false }),
  approveComment: (id: number, approved: boolean) =>
    request<Comment>(`/api/comments/${id}/approve`, {
      method: "PATCH",
      body: JSON.stringify({ approved }),
    }),
  deleteComment: (id: number) =>
    request<{ id: number }>(`/api/comments/${id}`, { method: "DELETE" }),
};

export type CommentInput = {
  postId: number;
  author: string;
  email?: string;
  content: string;
  parentId?: number;
  _gotcha?: string;
};
