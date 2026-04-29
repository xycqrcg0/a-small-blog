import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
    post: {
        count: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
}));

vi.mock("../config/prisma", () => ({ prisma: prismaMock }));

import { PostService } from "./post.service";

const basePost = {
    id: 1,
    slug: "a",
    title: "t",
    excerpt: null,
    content: "c",
    featuredImage: null,
    published: true,
    viewCount: 0,
    wordCount: 10,
    tags: "a",
    categoryId: null,
    category: null,
    createdAt: new Date("2026-04-28T00:00:00Z"),
    updatedAt: new Date("2026-04-28T00:00:00Z"),
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe("PostService", () => {
    it("lists posts with tags and date", async () => {
        prismaMock.post.count.mockResolvedValue(1);
        prismaMock.post.findMany.mockResolvedValue([
            {
                id: 1,
                slug: "a",
                title: "t",
                excerpt: null,
                content: "c",
                featuredImage: null,
                published: true,
                viewCount: 0,
                wordCount: 10,
                tags: "a, b",
                categoryId: null,
                category: { id: 1, name: "cat", slug: "cat", description: null },
                createdAt: new Date("2026-04-28T00:00:00Z"),
                updatedAt: new Date("2026-04-28T00:00:00Z"),
                _count: { comments: 0 },
            },
        ]);

        const res = await PostService.list({ page: 1, pageSize: 10 }, false);
        expect(res.total).toBe(1);
        expect(res.items[0].tags).toEqual(["a", " b"]);
        expect(res.items[0].date).toBe("2026-04-28");
    });

    it("lists dates and tags", async () => {
        prismaMock.post.findMany
            .mockResolvedValueOnce([
                { createdAt: new Date("2026-04-28T00:00:00Z") },
                { createdAt: new Date("2026-04-28T10:00:00Z") },
            ])
            .mockResolvedValueOnce([
                { tags: "a, b" },
                { tags: "b, c" },
            ]);

        const dates = await PostService.listDates();
        expect(dates).toEqual(["2026-04-28"]);

        const tags = await PostService.listTags();
        expect(tags).toEqual(["a", "b", "c"]);
    });

    it("rejects missing or unpublished posts", async () => {
        prismaMock.post.findUnique.mockResolvedValueOnce(null);
        await expect(PostService.getBySlug("a", false)).rejects.toMatchObject({ status: 404 });

        prismaMock.post.findUnique.mockResolvedValueOnce({ published: false });
        await expect(PostService.getBySlug("a", false)).rejects.toMatchObject({ status: 404 });
    });

    it("creates and updates posts", async () => {
        prismaMock.post.findUnique.mockResolvedValue(null);
        prismaMock.post.create.mockResolvedValue({
            id: 1,
            slug: "a",
            title: "t",
            excerpt: null,
            content: "c",
            featuredImage: null,
            published: true,
            viewCount: 0,
            wordCount: 10,
            tags: "a",
            categoryId: null,
            category: null,
            createdAt: new Date("2026-04-28T00:00:00Z"),
            updatedAt: new Date("2026-04-28T00:00:00Z"),
        });

        const created = await PostService.create({ slug: "a", title: "t", content: "c" });
        expect(created.slug).toBe("a");

        prismaMock.post.findUnique.mockResolvedValue({ ...basePost });
        prismaMock.post.findFirst.mockResolvedValue(null);
        prismaMock.post.update.mockResolvedValue({
            id: 1,
            slug: "b",
            title: "t",
            excerpt: null,
            content: "c",
            featuredImage: null,
            published: true,
            viewCount: 0,
            wordCount: 10,
            tags: "",
            categoryId: null,
            category: null,
            createdAt: new Date("2026-04-28T00:00:00Z"),
            updatedAt: new Date("2026-04-28T00:00:00Z"),
        });
        const updated = await PostService.update(1, { slug: "b" });
        expect(updated.slug).toBe("b");
    });

    it("prevents duplicate slug", async () => {
        prismaMock.post.findUnique.mockResolvedValue({ ...basePost });
        prismaMock.post.findFirst.mockResolvedValue({ id: 2 });
        await expect(PostService.update(1, { slug: "dup" })).rejects.toMatchObject({ status: 409 });
    });

    it("removes post", async () => {
        prismaMock.post.findUnique.mockResolvedValue({ ...basePost });
        prismaMock.post.delete.mockResolvedValue({ id: 1 });
        const res = await PostService.remove(1);
        expect(res).toEqual({ id: 1 });
    });
});
