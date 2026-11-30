import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const iphone = devices["iPhone 14"];

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    locale: "es-ES",
    timezoneId: "Europe/Madrid",
  },
  projects: [
    {
      name: "iphone14",
      use: {
        viewport: iphone.viewport,
        userAgent: iphone.userAgent,
        deviceScaleFactor: iphone.deviceScaleFactor,
        isMobile: true,
        hasTouch: true,
        browserName: "chromium",
      },
    },
    { name: "desktop-1440", use: { viewport: { width: 1440, height: 900 }, browserName: "chromium" } },
  ],
  webServer: {
    // Fresh test database, then the production server (run `npm run build` first).
    command: `node node_modules/tsx/dist/cli.mjs tests/e2e/prepare.ts && node node_modules/next/dist/bin/next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { DATABASE_PATH: "./data/e2e.db", UPLOADS_DIR: "./data/e2e-uploads", DEMO_MODE_ENABLED: "true" },
  },
});
