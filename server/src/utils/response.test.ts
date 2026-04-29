import { describe, expect, it, vi } from "vitest";
import { created, fail, ok } from "./response";

type MockRes = {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
};

function makeRes(): MockRes {
    const res = {
        status: vi.fn(),
        json: vi.fn(),
    } as MockRes;
    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);
    return res;
}

describe("response", () => {
    it("ok returns 200", () => {
        const res = makeRes();
        ok(res as any, { id: 1 });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ code: 0, message: "ok", data: { id: 1 } });
    });

    it("created returns 201", () => {
        const res = makeRes();
        created(res as any, { id: 2 }, "made");
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ code: 0, message: "made", data: { id: 2 } });
    });

    it("fail returns status and code", () => {
        const res = makeRes();
        fail(res as any, 400, "bad", 123);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ code: 123, message: "bad", data: null });
    });
});
