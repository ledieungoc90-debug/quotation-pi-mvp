import { expect, it } from "vitest";
import { getDocument, saveDraft } from "@/modules/documents/service";
import { exportDocument } from "@/modules/documents/export/service";

it("creates immutable paired versions", async()=>{const base={type:"PI" as const,date:"2026-07-16",currency:"USD",seller:{company:"Seller",address:"SZ",phone:"1"},buyer:{company:"Buyer",address:"UK"},lines:[{productCode:"P1",description:"Product",quantity:1,unit:"PCS",unitPriceMinor:100}],freightMinor:0,otherFeesMinor:0,discountMinor:0,tradeTerm:"FOB",paymentTerm:"T/T",delivery:"10 days",showBank:false,bank:null};const d=saveDraft(base);const a=await exportDocument(d.id);const b=await exportDocument(d.id);expect(a.version).toBe(1);expect(b.version).toBe(2);expect(a.excelKey).not.toBe(b.excelKey);expect(a.pdfKey).not.toBe(b.pdfKey);saveDraft({...base,lines:[{...base.lines[0],unitPriceMinor:200}]},d.id);expect(getDocument(d.id)?.status).toBe("DRAFT");});
