import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 30000,
  use: { baseURL: "http://127.0.0.1:7511", browserName: "chromium", viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" },
  webServer: { command: "npx next start --hostname 127.0.0.1 --port 7511", url: "http://127.0.0.1:7511/design-system", reuseExistingServer: !process.env.CI, timeout: 120000 },
});
