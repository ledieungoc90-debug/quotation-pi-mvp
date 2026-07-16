import { defineConfig } from "@playwright/test";

const sandboxRoot = process.env.E2E_SANDBOX_ROOT;
if (!sandboxRoot || !process.env.SQLITE_PATH || !process.env.PRIVATE_STORAGE_DIR) {
  throw new Error("Run Playwright through npm run test:e2e so it uses an isolated tests/.tmp sandbox");
}

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: "npm.cmd run dev",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    env: {
      SQLITE_PATH: process.env.SQLITE_PATH,
      PRIVATE_STORAGE_DIR: process.env.PRIVATE_STORAGE_DIR,
      E2E_SANDBOX_ROOT: sandboxRoot,
    },
  },
});
