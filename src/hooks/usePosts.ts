import { api } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import type { ListCommentQuery, ListPostQuery } from "../types/post";

export function usePosts(query: ListPostQuery = {}) {
  const key = JSON.stringify(query);
  return useAsync(() => api.listPosts(query), [key]);
}

export function usePost(slug: string | undefined) {
  return useAsync(() => {
    if (!slug) return Promise.reject(new Error("no slug"));
    return api.getPost(slug);
  }, [slug]);
}

export function useStats() {
  return useAsync(() => api.summary(), []);
}

export function useTags() {
  return useAsync(() => api.listTags(), []);
}

export function useDatesWithPosts() {
  return useAsync(() => api.listDates(), []);
}

export function useCategories() {
  return useAsync(() => api.listCategories(), []);
}

export function useComments(query: ListCommentQuery = {}) {
  const key = JSON.stringify(query);
  return useAsync(() => api.listComments(query), [key]);
}
