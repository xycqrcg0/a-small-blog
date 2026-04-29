import { describe, expect, it } from "vitest";
import { formatDate } from "./format";

describe("formatDate", () => {
    it("formats ISO date", () => {
        expect(formatDate("2026-03-22")).toBe("2026/03/22");
    });

    it("returns input for invalid date", () => {
        expect(formatDate("not-a-date")).toBe("not-a-date");
    });
});
