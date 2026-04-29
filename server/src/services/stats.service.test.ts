import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
    post: {
        count: vi.fn(),
        findMany: vi.fn(),
    },
    category: {
        count: vi.fn(),
    },
    comment: {
        count: vi.fn(),
    },
    pageView: {
        count: vi.fn(),
        findMany: vi.fn(),
        groupBy: vi.fn(),
    },
}));

vi.mock("../config/prisma", () => ({ prisma: prismaMock }));

import { StatsService } from "./stats.service";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("StatsService", () => {
    it("summarizes stats", async () => {
        prismaMock.post.count
            .mockResolvedValueOnce(10)
            .mockResolvedValueOnce(7);
        prismaMock.category.count.mockResolvedValue(3);
        prismaMock.comment.count.mockResolvedValue(5);
        prismaMock.pageView.count
            .mockResolvedValueOnce(100)
            .mockResolvedValueOnce(9);
        prismaMock.post.findMany
            .mockResolvedValueOnce([{ id: 1, slug: "a", title: "t", viewCount: 10 }])
            .mockResolvedValueOnce([{ tags: "a, b" }, { tags: "b" }]);

        const res = await StatsService.summary();
        expect(res.totalPosts).toBe(10);
        expect(res.publishedPosts).toBe(7);
        expect(res.tags).toBe(2);
        expect(res.topPosts).toEqual([{ id: 1, slug: "a", title: "t", viewCount: 10 }]);
    });

    it("builds daily buckets", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-04-27T00:00:00Z"));
        prismaMock.pageView.findMany.mockResolvedValue([
            { visitedAt: new Date("2026-04-26T00:00:00Z") },
            { visitedAt: new Date("2026-04-26T12:00:00Z") },
        ]);

        const res = await StatsService.daily(2);
        expect(res.length).toBe(2);
        expect(res[0].count).toBe(2);
        vi.useRealTimers();
    });

    it("groups by path and lists recent", async () => {
        prismaMock.pageView.groupBy.mockResolvedValue([
            { path: "/a", _count: { path: 3 } },
        ]);
        prismaMock.pageView.findMany.mockResolvedValue([{ id: 1 }]);

        const byPath = await StatsService.byPath(1);
        expect(byPath).toEqual([{ path: "/a", count: 3 }]);

        const recent = await StatsService.recent(1);
        expect(recent).toEqual([{ id: 1 }]);
    });
});
