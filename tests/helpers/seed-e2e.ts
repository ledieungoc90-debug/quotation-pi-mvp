import { createPrivateStorage } from "@/lib/storage";
import { sqlite } from "@/db/client";
import { listProducts, saveProduct } from "@/modules/products/service";
import {
  saveCompanyBank,
  saveCompanyPayment,
  saveCompanyProfile,
  setCompanyDefaults,
  setDefaultCompany,
  setLastUsedCompany,
} from "@/modules/settings/company-service";
import { ensureWorkspaceCompanies } from "@/modules/settings/workspace-companies";
import { resolve } from "node:path";

async function seed() {
  const imageKey = "products/e2e-hat.png";
  const storageDir = process.env.PRIVATE_STORAGE_DIR;
  if (!storageDir || !process.env.E2E_SANDBOX_ROOT || !resolve(storageDir).startsWith(`${resolve("tests/.tmp")}\\`)) throw new Error("E2E seed requires an isolated tests/.tmp storage directory");
  await createPrivateStorage(storageDir).put(imageKey, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64"));
  const fixtures = process.env.HAT_CATALOG_PDF ? [["E2E-001", "Test Organizer"]] : [["A-001", "Baseball Cap A-001"], ["C-016", "Baseball Cap C-016"], ["E2E-001", "Test Organizer"]];
  for (const [code, name] of fixtures as Array<[string,string]>) {
    const existing = (listProducts(code, true) as any[]).find((product) => product.code === code);
    saveProduct({ code, nameEn:name, category:code === "E2E-001" ? "Organizer" : "Baseball Cap", unit:"PCS", imageKey:code === "E2E-001" ? undefined : imageKey, referencePriceMinor:null, source:"e2e", active:true }, existing?.id);
  }

  const { viwanId, panvetorId } = ensureWorkspaceCompanies();
  saveCompanyProfile({ internalName:"维万", company:"Viwan Trading Co., Ltd.", address:"Guangzhou, China", contact:"E2E Contact", phone:"+86 20 1234", email:"e2e@example.com" }, viwanId);
  sqlite.prepare("DELETE FROM payment_terms WHERE company_id=?").run(viwanId);
  sqlite.prepare("DELETE FROM bank_accounts WHERE company_id=?").run(viwanId);
  const paymentId = saveCompanyPayment(viwanId, { label:"维万 T/T", body:"T/T, 30% in advance and 70% before shipment." });
  const bankId = saveCompanyBank(viwanId, { label:"维万 USD", accountName:"Viwan Trading Co., Ltd.", accountNumber:"VIWAN-001", swift:"VIWANCN", bankName:"Viwan Bank" });
  setCompanyDefaults(viwanId, { paymentId, bankId });
  sqlite.prepare("DELETE FROM payment_terms WHERE company_id=?").run(panvetorId);
  sqlite.prepare("DELETE FROM bank_accounts WHERE company_id=?").run(panvetorId);
  setCompanyDefaults(panvetorId, { paymentId:null, bankId:null });
  setDefaultCompany(viwanId);
  setLastUsedCompany(viwanId);
}

seed().catch((error) => { console.error(error); process.exitCode = 1; });
