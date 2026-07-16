import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  webServer: { command: "npm.cmd run dev", url: "http://localhost:3000", reuseExistingServer: true },
});
