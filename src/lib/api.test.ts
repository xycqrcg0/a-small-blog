import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, authStore } from "./api";

describe("api", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.restoreAllMocks();
    });

    it("adds Authorization header when token exists", async () => {
        authStore.set("token-1");
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(
                JSON.stringify({ code: 0, message: "ok", data: { total: 0, page: 1, pageSize: 10, items: [] } }),
                { status: 200, headers: { "Content-Type": "application/json" } },
            ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await api.listPosts({ page: 1 });

        const [, init] = fetchMock.mock.calls[0];
        const headers = new Headers(init?.headers as HeadersInit);
        expect(headers.get("Authorization")).toBe("Bearer token-1");
    });

    it("clears token and throws on 401", async () => {
        authStore.set("token-2");
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify({ code: 401, message: "unauthorized", data: null }), {
                status: 401,
                headers: { "Content-Type": "application/json" },
            }),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(api.listTags()).rejects.toBeInstanceOf(ApiError);
        expect(authStore.token).toBeNull();
    });

    it("throws when response code is non-zero", async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify({ code: 123, message: "bad", data: null }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(api.listCategories()).rejects.toMatchObject({
            name: "ApiError",
            status: 200,
            code: 123,
        });
    });
});
