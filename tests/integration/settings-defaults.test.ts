import { afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

process.env.SQLITE_PATH = `./data/test-${randomUUID()}.db`;
const { sqlite } = await import("@/db/client");
const { getSettings, saveDefaults } = await import("@/modules/settings/service");

afterAll(() => sqlite.close());

it("persists default document terms", () => {
  saveDefaults({ currency:"EUR", tradeTerm:"CIF", validDays:21, delivery:"15 days", notes:"Handle with care" });
  expect(getSettings().defaults).toEqual({ currency:"EUR", tradeTerm:"CIF", validDays:21, delivery:"15 days", notes:"Handle with care" });
});
