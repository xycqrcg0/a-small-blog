import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: {
    environment: "jsdom",
    setupFiles: "src/setupTests.ts",
    coverage: {
      reporter: ["text", "html", "json"],
      include: ["src/lib/**", "src/hooks/**"],
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80,
    },
  },
});

