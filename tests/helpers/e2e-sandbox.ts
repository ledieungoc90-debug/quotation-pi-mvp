import { resolve, sep } from "node:path";

export type E2eSandbox = { root:string; sqlitePath:string; storageDir:string };

export function createE2eSandbox(runId:string):E2eSandbox {
  if (!/^[a-zA-Z0-9-]+$/.test(runId)) throw new Error("Invalid E2E run id");
  const root = resolve("tests/.tmp", runId);
  return { root, sqlitePath:resolve(root, "app.db"), storageDir:resolve(root, "files") };
}

export function isSafeE2eSandboxPath(candidate:string) {
  const tempRoot = resolve("tests/.tmp");
  const resolved = resolve(candidate);
  return resolved.startsWith(`${tempRoot}${sep}`) && resolved !== tempRoot;
}
