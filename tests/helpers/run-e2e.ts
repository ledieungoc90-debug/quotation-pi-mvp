import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createE2eSandbox, isSafeE2eSandboxPath } from "./e2e-sandbox";

function fingerprint(path:string) {
  if (!existsSync(path)) return null;
  const stat = statSync(path);
  return { hash:createHash("sha256").update(readFileSync(path)).digest("hex"), mtimeMs:stat.mtimeMs, size:stat.size };
}

function run(command:string, env:NodeJS.ProcessEnv) {
  const result = spawnSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", command], { cwd:process.cwd(), env, stdio:"inherit" });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const sandbox = createE2eSandbox(`${Date.now()}-${randomUUID()}`);
if (!isSafeE2eSandboxPath(sandbox.root)) throw new Error(`Unsafe E2E sandbox: ${sandbox.root}`);
mkdirSync(sandbox.storageDir, { recursive:true });
const defaultDatabase = resolve("data/app.db");
const before = fingerprint(defaultDatabase);
const env = { ...process.env, E2E_SANDBOX_ROOT:sandbox.root, SQLITE_PATH:sandbox.sqlitePath, PRIVATE_STORAGE_DIR:sandbox.storageDir };

let status = 1;
try {
  status = run("node_modules\\.bin\\tsx.cmd tests\\helpers\\seed-e2e.ts", env);
  const playwrightArgs = process.argv.slice(2);
  if (playwrightArgs.some((arg) => /[&|<>^]/.test(arg))) throw new Error("Unsafe Playwright argument");
  if (status === 0) status = run(`node_modules\\.bin\\playwright.cmd test ${playwrightArgs.join(" ")}`, env);
  const after = fingerprint(defaultDatabase);
  if (JSON.stringify(after) !== JSON.stringify(before)) throw new Error("E2E modified data/app.db");
} finally {
  if (!isSafeE2eSandboxPath(sandbox.root)) throw new Error(`Refusing unsafe cleanup: ${sandbox.root}`);
  rmSync(sandbox.root, { recursive:true, force:true });
}
process.exitCode = status;
