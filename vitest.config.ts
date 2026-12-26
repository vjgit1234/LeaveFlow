import path from "node:path";
import { defineConfig } from "vitest/config";

const alias = { "@": path.resolve(__dirname, "src") };

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        resolve: { alias },
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          environment: "node",
          // Each test file gets its own isolated SQLite database (D12).
          fileParallelism: false,
          // beforeAll runs `prisma migrate deploy`, which can approach the
          // default 10 s limit on slow machines.
          hookTimeout: 60_000,
        },
      },
      {
        resolve: { alias },
        test: {
          // Calls the real AI service, so only on purpose:
          // npm run eval:questions
          name: "evaluation",
          include:
            process.env.npm_lifecycle_event === "eval:questions"
              ? ["tests/evaluation/**/*.eval.ts"]
              : [],
          environment: "node",
        },
      },
    ],
  },
});
