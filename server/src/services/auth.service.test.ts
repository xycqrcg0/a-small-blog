import { describe, expect, it, vi } from "vitest";

const envVars = vi.hoisted(() => {
    process.env.ADMIN_USERNAME = "admin";
    process.env.ADMIN_PASSWORD = "password";
    process.env.JWT_SECRET = "secret";
    process.env.JWT_EXPIRES_IN = "7d";
});

vi.mock("bcryptjs", () => ({
    default: {
        hash: vi.fn(),
        compare: vi.fn(),
    },
}));

vi.mock("jsonwebtoken", () => ({
    default: {
        sign: vi.fn(),
        verify: vi.fn(),
    },
}));

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthService } from "./auth.service";

const bcryptMock = bcrypt as unknown as { hash: ReturnType<typeof vi.fn>; compare: ReturnType<typeof vi.fn> };
const jwtMock = jwt as unknown as { sign: ReturnType<typeof vi.fn>; verify: ReturnType<typeof vi.fn> };

describe("AuthService", () => {
    it("returns null for invalid username", async () => {
        const res = await AuthService.verifyCredentials("nope", "pw");
        expect(res).toBeNull();
    });

    it("verifies credentials", async () => {
        bcryptMock.hash.mockResolvedValue("hash");
        bcryptMock.compare.mockResolvedValue(true);
        const res = await AuthService.verifyCredentials("admin", "password");
        expect(res).toEqual({ sub: "admin", username: "admin" });
    });

    it("signs token", () => {
        jwtMock.sign.mockReturnValue("token");
        const token = AuthService.signToken({ sub: "admin", username: "admin" });
        expect(token).toBe("token");
        expect(jwtMock.sign).toHaveBeenCalled();
    });

    it("rejects invalid token payload", () => {
        jwtMock.verify.mockReturnValue("bad");
        expect(() => AuthService.verifyToken("t")).toThrow("invalid token payload");
    });

    it("verifies token payload", () => {
        jwtMock.verify.mockReturnValue({ sub: "u1", username: "u" });
        const payload = AuthService.verifyToken("t");
        expect(payload).toEqual({ sub: "u1", username: "u" });
    });
});
