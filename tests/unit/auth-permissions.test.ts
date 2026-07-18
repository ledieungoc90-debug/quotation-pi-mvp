import { describe, expect, it } from "vitest";
import { hasPermission, normalizePermissions } from "@/modules/auth/permissions";

describe("account permissions", () => {
  it("gives administrators every permission", () => {
    expect(hasPermission({ role:"ADMIN", permissions:[] }, "USERS_MANAGE")).toBe(true);
  });

  it("limits regular users to selected permissions", () => {
    const actor = { role:"USER" as const, permissions:normalizePermissions(["DOCUMENTS_EDIT","UNKNOWN"]) };
    expect(hasPermission(actor,"DOCUMENTS_EDIT")).toBe(true);
    expect(hasPermission(actor,"DOCUMENTS_VIEW")).toBe(true);
    expect(hasPermission(actor,"DOCUMENTS_EXPORT")).toBe(false);
    expect(actor.permissions).toEqual(["DOCUMENTS_EDIT"]);
  });
});
