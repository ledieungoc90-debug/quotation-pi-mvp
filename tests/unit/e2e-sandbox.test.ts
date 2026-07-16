import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { createE2eSandbox, isSafeE2eSandboxPath } from "../helpers/e2e-sandbox";

describe("E2E sandbox", () => {
  it("creates database and storage paths only below tests/.tmp", () => {
    const sandbox = createE2eSandbox("fixed-run-id");
    expect(sandbox.root).toBe(resolve("tests/.tmp/fixed-run-id"));
    expect(sandbox.sqlitePath).toBe(resolve("tests/.tmp/fixed-run-id/app.db"));
    expect(sandbox.storageDir).toBe(resolve("tests/.tmp/fixed-run-id/files"));
    expect(isSafeE2eSandboxPath(sandbox.root)).toBe(true);
  });

  it("rejects cleanup paths outside tests/.tmp", () => {
    expect(isSafeE2eSandboxPath(resolve("data"))).toBe(false);
    expect(isSafeE2eSandboxPath(resolve("tests/.tmp"))).toBe(false);
    expect(isSafeE2eSandboxPath(resolve("tests/.tmp/../.."))).toBe(false);
  });
});
