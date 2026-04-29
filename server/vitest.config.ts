import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        setupFiles: ["src/test/setup.ts"],
    },
    coverage: {
        reporter: ["text", "html", "json"],
        include: ["src/services/**", "src/utils/**"],
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
    },
});
