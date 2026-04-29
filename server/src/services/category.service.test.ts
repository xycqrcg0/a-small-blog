import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
    category: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
}));

vi.mock("../config/prisma", () => ({ prisma: prismaMock }));

import { CategoryService } from "./category.service";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("CategoryService", () => {
    it("lists categories", async () => {
        prismaMock.category.findMany.mockResolvedValue([{ id: 1 }]);
        const res = await CategoryService.list();
        expect(res).toEqual([{ id: 1 }]);
    });

    it("throws when category not found", async () => {
        prismaMock.category.findUnique.mockResolvedValue(null);
        await expect(CategoryService.getById(1)).rejects.toMatchObject({ status: 404 });
    });

    it("creates category when unique", async () => {
        prismaMock.category.findFirst.mockResolvedValue(null);
        prismaMock.category.create.mockResolvedValue({ id: 1, name: "a" });
        const res = await CategoryService.create({ name: "a", slug: "a" });
        expect(res).toEqual({ id: 1, name: "a" });
    });

    it("prevents duplicate create", async () => {
        prismaMock.category.findFirst.mockResolvedValue({ id: 1 });
        await expect(CategoryService.create({ name: "a", slug: "a" })).rejects.toMatchObject({ status: 409 });
    });

    it("prevents duplicate update", async () => {
        prismaMock.category.findUnique.mockResolvedValue({ id: 1 });
        prismaMock.category.findFirst.mockResolvedValue({ id: 2 });
        await expect(CategoryService.update(1, { name: "b" })).rejects.toMatchObject({ status: 409 });
    });

    it("removes category", async () => {
        prismaMock.category.findUnique.mockResolvedValue({ id: 1 });
        prismaMock.category.delete.mockResolvedValue({ id: 1 });
        const res = await CategoryService.remove(1);
        expect(res).toEqual({ id: 1 });
    });
});
