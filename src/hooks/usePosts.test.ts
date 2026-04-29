import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { api } from "../lib/api";
import { useCategories, useComments, useDatesWithPosts, usePost, usePosts, useStats, useTags } from "./usePosts";

vi.mock("../lib/api", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../lib/api")>();
    return {
        ApiError: actual.ApiError,
        api: {
            listPosts: vi.fn().mockResolvedValue({ total: 0, page: 1, pageSize: 10, items: [] }),
            getPost: vi.fn().mockResolvedValue({ id: 1, slug: "a", title: "t" }),
            summary: vi.fn().mockResolvedValue({ posts: 0 }),
            listTags: vi.fn().mockResolvedValue(["a"]),
            listDates: vi.fn().mockResolvedValue(["2026-04-28"]),
            listCategories: vi.fn().mockResolvedValue([]),
            listComments: vi.fn().mockResolvedValue({ total: 0, page: 1, pageSize: 10, items: [] }),
        },
    };
});

const apiMock = vi.mocked(api);

describe("hooks", () => {
    it("usePosts calls listPosts", async () => {
        const { result } = renderHook(() => usePosts({ page: 1 }));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(apiMock.listPosts).toHaveBeenCalledWith({ page: 1 });
    });

    it("usePost rejects when slug is missing", async () => {
        const { result } = renderHook(() => usePost(undefined));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error?.message).toBe("no slug");
    });

    it("useStats, useTags, useDatesWithPosts, useCategories, useComments", async () => {
        const stats = renderHook(() => useStats());
        const tags = renderHook(() => useTags());
        const dates = renderHook(() => useDatesWithPosts());
        const cats = renderHook(() => useCategories());
        const comments = renderHook(() => useComments({ postId: 1 }));

        await waitFor(() => expect(stats.result.current.loading).toBe(false));
        await waitFor(() => expect(tags.result.current.loading).toBe(false));
        await waitFor(() => expect(dates.result.current.loading).toBe(false));
        await waitFor(() => expect(cats.result.current.loading).toBe(false));
        await waitFor(() => expect(comments.result.current.loading).toBe(false));

        expect(apiMock.summary).toHaveBeenCalled();
        expect(apiMock.listTags).toHaveBeenCalled();
        expect(apiMock.listDates).toHaveBeenCalled();
        expect(apiMock.listCategories).toHaveBeenCalled();
        expect(apiMock.listComments).toHaveBeenCalledWith({ postId: 1 });
    });
});
