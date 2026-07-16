import { expect, it } from "vitest";
import { getDocument, saveDraft } from "@/modules/documents/service";
import { exportDocument, readVersionFile } from "@/modules/documents/export/service";
import { saveCompanyProfile, saveIncompleteCompanyProfile } from "@/modules/settings/company-service";

it("creates immutable paired versions", async()=>{const base={type:"PI" as const,date:"2026-07-16",currency:"USD",seller:{company:"Seller",address:"SZ",phone:"1"},buyer:{company:"Buyer",address:"UK"},lines:[{productCode:"P1",description:"Product",quantity:1,unit:"PCS",unitPriceMinor:100}],freightMinor:0,otherFeesMinor:0,discountMinor:0,tradeTerm:"FOB",paymentTerm:"T/T",delivery:"10 days",showBank:false,bank:null};const d=saveDraft(base);const a=await exportDocument(d.id);const b=await exportDocument(d.id);expect(a.version).toBe(1);expect(b.version).toBe(2);expect(a.excelKey).not.toBe(b.excelKey);expect(a.pdfKey).not.toBe(b.pdfKey);saveDraft({...base,lines:[{...base.lines[0],unitPriceMinor:200}]},d.id);expect(getDocument(d.id)?.status).toBe("DRAFT");});

it("allocates distinct durable versions for concurrent exports", async()=>{
  const draft=saveDraft(basePi());

  const exports=await Promise.all([exportDocument(draft.id),exportDocument(draft.id)]);

  expect(exports.map((item)=>item.version).sort()).toEqual([1,2]);
  expect(new Set(exports.map((item)=>item.excelKey))).toHaveLength(2);
  expect(new Set(exports.map((item)=>item.pdfKey))).toHaveLength(2);
  await expect(readVersionFile(draft.id,1,"xlsx")).resolves.toBeInstanceOf(Buffer);
  await expect(readVersionFile(draft.id,1,"pdf")).resolves.toBeInstanceOf(Buffer);
  await expect(readVersionFile(draft.id,2,"xlsx")).resolves.toBeInstanceOf(Buffer);
  await expect(readVersionFile(draft.id,2,"pdf")).resolves.toBeInstanceOf(Buffer);
});

it("rejects formal PI export when the current source company is incomplete", async()=>{
  const companyId=saveIncompleteCompanyProfile({internalName:`Panvetor-${crypto.randomUUID()}`,company:"Panvetor"});
  const draft=saveDraft({type:"PI",date:"2026-07-16",currency:"USD",sourceCompanyId:companyId,seller:{company:"Panvetor",address:"",phone:""},buyer:{company:"Buyer",address:"UK"},lines:[{productCode:"P1",description:"Product",quantity:1,unit:"PCS",unitPriceMinor:100}],freightMinor:0,otherFeesMinor:0,discountMinor:0,tradeTerm:"FOB",paymentTerm:"",delivery:"10 days",showBank:false,bank:null});
  await expect(exportDocument(draft.id)).rejects.toMatchObject({message:"Document is incomplete",issues:expect.arrayContaining([expect.objectContaining({field:"seller"})])});
  expect(getDocument(draft.id)?.status).toBe("DRAFT");
});

it("rejects a PI with an incomplete seller even without a source company id",async()=>{
  const draft=saveDraft({...basePi(),seller:{company:"Legacy",address:"",phone:""}});
  await expect(exportDocument(draft.id)).rejects.toMatchObject({issues:expect.arrayContaining([expect.objectContaining({field:"seller"})])});
});

it("exports a complete legacy PI without a source company id",async()=>{
  const draft=saveDraft(basePi());
  await expect(exportDocument(draft.id)).resolves.toMatchObject({version:1});
});

it("exports PI for a complete bound company without payment or bank presets",async()=>{
  const companyId=saveCompanyProfile({internalName:`Complete-${crypto.randomUUID()}`,company:"Complete",address:"SZ",phone:"1",contact:"",email:""});
  const draft=saveDraft({...basePi(),sourceCompanyId:companyId});
  await expect(exportDocument(draft.id)).resolves.toMatchObject({version:1});
});

function basePi(){return {type:"PI" as const,date:"2026-07-16",currency:"USD",seller:{company:"Legacy",address:"SZ",phone:"1"},buyer:{company:"Buyer",address:"UK"},lines:[{productCode:"P1",description:"Product",quantity:1,unit:"PCS",unitPriceMinor:100}],freightMinor:0,otherFeesMinor:0,discountMinor:0,tradeTerm:"FOB",paymentTerm:"",delivery:"10 days",showBank:false,bank:null};}
