import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  // Tests share four stand-in users and one database, so run one at a time.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Playwright's bundled Chromium does not support macOS 13; use the
        // installed Google Chrome there. CI (Linux) uses bundled Chromium.
        // See specs/000-app-scaffold DEV-3.
        ...(process.platform === "darwin" ? { channel: "chrome" } : {}),
      },
    },
  ],
  webServer: {
    // Starts the application with its own temporary database.
    command: `node tests/e2e/start-server.mjs ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    // Lets the script remove its database before it stops.
    gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
  },
});
