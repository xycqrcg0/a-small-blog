import { describe, expect, it, vi } from "vitest";
import { daysInMonth, isoToParts, makeISO, mondayIndex, pad2, startOfMonth, todayISO } from "./date";

describe("date utils", () => {
    it("pad2 returns leading zero", () => {
        expect(pad2(3)).toBe("03");
        expect(pad2(12)).toBe("12");
    });

    it("todayISO uses system date", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-04-28T08:00:00Z"));
        expect(todayISO()).toBe("2026-04-28");
        vi.useRealTimers();
    });

    it("isoToParts parses ISO", () => {
        expect(isoToParts("2026-04-28")).toEqual({ y: 2026, mo: 4, d: 28 });
        expect(isoToParts("bad")).toBeNull();
    });

    it("makeISO formats components", () => {
        expect(makeISO(2026, 4, 3)).toBe("2026-04-03");
    });

    it("startOfMonth and daysInMonth", () => {
        const d = startOfMonth(2024, 2);
        expect(d.getFullYear()).toBe(2024);
        expect(d.getMonth()).toBe(1);
        expect(d.getDate()).toBe(1);
        expect(daysInMonth(2024, 2)).toBe(29);
    });

    it("mondayIndex uses Monday-first", () => {
        const sunday = new Date("2026-04-26T00:00:00Z");
        expect(mondayIndex(sunday)).toBe(6);
    });
});
