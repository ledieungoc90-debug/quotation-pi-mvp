import { afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

process.env.SQLITE_PATH = `./data/test-${randomUUID()}.db`;
const { sqlite } = await import("@/db/client");
const {
  getCompanyProfile,
  getPreferredCompany,
  listCompanyProfiles,
  saveCompanyProfile,
} = await import("@/modules/settings/company-service");
const { saveProduct } = await import("@/modules/products/service");
const {
  ensureWorkspaceCompanies,
  isCompanyComplete,
  listWorkspaceProducts,
} = await import("@/modules/settings/workspace-companies");

afterAll(() => sqlite.close());

it("creates Viwan and Panvetor exactly once without inventing complete profile data", () => {
  const first = ensureWorkspaceCompanies();
  const second = ensureWorkspaceCompanies();

  expect(second).toEqual(first);
  expect(listCompanyProfiles().filter((company) => ["维万", "Panvetor"].includes(company.internal_name))).toHaveLength(2);
  expect(getPreferredCompany()?.id).toBe(first.viwanId);
  expect(getCompanyProfile(first.viwanId)).toMatchObject({ company: "维万", address: "", phone: "" });
  expect(isCompanyComplete(getCompanyProfile(first.viwanId)!)).toBe(false);
  expect(isCompanyComplete(getCompanyProfile(first.panvetorId)!)).toBe(false);
});

it("maps an existing default company to Viwan and preserves historical companies", () => {
  const legacyId = saveCompanyProfile({
    internalName: "Legacy Default",
    company: "Legacy Trading Ltd.",
    address: "Guangzhou",
    contact: "Amy",
    phone: "100",
    email: "legacy@example.com",
  });
  const historicalId = saveCompanyProfile({
    internalName: "Historical",
    company: "Historical Ltd.",
    address: "Shenzhen",
    contact: "",
    phone: "200",
    email: "",
  });

  sqlite.prepare("DELETE FROM company_profiles WHERE internal_name IN ('维万','Panvetor')").run();
  sqlite.prepare("UPDATE company_profiles SET is_default=CASE WHEN id=? THEN 1 ELSE 0 END").run(legacyId);
  const result = ensureWorkspaceCompanies();

  expect(result.viwanId).toBe(legacyId);
  expect(getCompanyProfile(legacyId)).toMatchObject({ internal_name: "维万", company: "Legacy Trading Ltd.", address: "Guangzhou", phone: "100" });
  expect(getCompanyProfile(historicalId)).toBeDefined();
});

it("keeps all products shared between both companies", () => {
  const productId = saveProduct({ code: "SHARED-001", nameEn: "Shared product", unit: "PCS" });
  const { viwanId, panvetorId } = ensureWorkspaceCompanies();

  expect(listWorkspaceProducts(viwanId).map((product) => product.code)).toEqual(listWorkspaceProducts(panvetorId).map((product) => product.code));
  expect(listWorkspaceProducts(viwanId).some((product) => product.id === productId)).toBe(true);
});
