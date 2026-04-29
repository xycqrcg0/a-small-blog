import { describe, expect, it } from "vitest";
import { renderMarkdown } from "./markdown";

describe("renderMarkdown", () => {
    it("renders basic markdown", () => {
        const html = renderMarkdown("Hello");
        expect(html).toContain("<p>");
        expect(html).toContain("Hello");
    });

    it("sanitizes script tags", () => {
        const html = renderMarkdown("<script>alert(1)</script>hi");
        expect(html).not.toContain("<script>");
        expect(html).toContain("hi");
    });
});
