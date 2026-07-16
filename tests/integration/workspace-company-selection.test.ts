import { afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

process.env.SQLITE_PATH = `./data/test-${randomUUID()}.db`;

const { sqlite } = await import("@/db/client");
const { getPreferredCompany } = await import("@/modules/settings/company-service");
const { ensureWorkspaceCompanies, selectWorkspaceCompany } = await import("@/modules/settings/workspace-companies");

afterAll(() => sqlite.close());

it("persists the selected company as the next preferred company", async () => {
  const { panvetorId } = ensureWorkspaceCompanies();

  await selectWorkspaceCompany(panvetorId);

  expect(getPreferredCompany()?.id).toBe(panvetorId);
});
