import { describe, expect, it } from "vitest";
import { HttpError, badRequest, conflict, notFound } from "./httpError";

describe("httpError", () => {
    it("creates HttpError with status and code", () => {
        const err = new HttpError(401, "no", 999);
        expect(err.status).toBe(401);
        expect(err.code).toBe(999);
        expect(err.message).toBe("no");
    });

    it("helpers create errors", () => {
        expect(notFound("Post")).toMatchObject({ status: 404, message: "Post not found" });
        expect(badRequest("bad")).toMatchObject({ status: 400, message: "bad" });
        expect(conflict("dup")).toMatchObject({ status: 409, message: "dup" });
    });
});
