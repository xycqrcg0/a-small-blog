import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
    comment: {
        count: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
    post: {
        findUnique: vi.fn(),
    },
}));

vi.mock("../config/prisma", () => ({ prisma: prismaMock }));

import { CommentService } from "./comment.service";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("CommentService", () => {
    it("lists comments for public", async () => {
        prismaMock.comment.count.mockResolvedValue(1);
        prismaMock.comment.findMany.mockResolvedValue([{ id: 1 }]);

        const res = await CommentService.list({ page: 1, pageSize: 10 }, false);
        expect(res.total).toBe(1);
        expect(prismaMock.comment.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { approved: true },
            }),
        );
    });

    it("lists comments for admin", async () => {
        prismaMock.comment.count.mockResolvedValue(1);
        prismaMock.comment.findMany.mockResolvedValue([{ id: 1 }]);

        const res = await CommentService.list({ page: 1, pageSize: 10 }, true);
        expect(res.total).toBe(1);
        expect(prismaMock.comment.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {},
            }),
        );
    });

    it("rejects missing post", async () => {
        prismaMock.post.findUnique.mockResolvedValue(null);
        await expect(CommentService.create({ postId: 1, author: "a", content: "c" })).rejects.toMatchObject({ status: 404 });
    });

    it("rejects invalid parent", async () => {
        prismaMock.post.findUnique.mockResolvedValue({ id: 1 });
        prismaMock.comment.findUnique.mockResolvedValue({ id: 2, postId: 9 });
        await expect(
            CommentService.create({ postId: 1, author: "a", content: "c", parentId: 2 }),
        ).rejects.toMatchObject({ status: 400 });
    });

    it("creates comment", async () => {
        prismaMock.post.findUnique.mockResolvedValue({ id: 1 });
        prismaMock.comment.create.mockResolvedValue({ id: 1 });
        const res = await CommentService.create({ postId: 1, author: "a", content: "c" });
        expect(res).toEqual({ id: 1 });
    });

    it("approves and removes", async () => {
        prismaMock.comment.findUnique.mockResolvedValue({ id: 1 });
        prismaMock.comment.update.mockResolvedValue({ id: 1, approved: true });
        const updated = await CommentService.approve(1, true);
        expect(updated).toEqual({ id: 1, approved: true });

        prismaMock.comment.delete.mockResolvedValue({ id: 1 });
        const removed = await CommentService.remove(1);
        expect(removed).toEqual({ id: 1 });
    });
});
