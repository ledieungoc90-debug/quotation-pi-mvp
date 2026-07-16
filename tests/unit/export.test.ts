import { expect, it } from "vitest";
import { renderExcel } from "@/modules/documents/export/excel";
import { renderPdf } from "@/modules/documents/export/pdf";
import type { DocumentSnapshot } from "@/modules/documents/types";

const snapshot:DocumentSnapshot={type:"PI",number:"PI-20260716-0001",date:"2026-07-16",currency:"USD",seller:{company:"Seller Ltd",address:"Shenzhen",phone:"1"},buyer:{company:"Buyer Ltd",address:"London",destination:"Lagos"},lines:[{productCode:"BAG-001",description:"Bag organizer",quantity:2,unit:"PCS",unitPriceMinor:1000}],freightMinor:100,otherFeesMinor:0,discountMinor:0,totals:{subtotalMinor:2000,freightMinor:100,otherFeesMinor:0,discountMinor:0,totalMinor:2100},tradeTerm:"FOB",paymentTerm:"T/T",delivery:"15 days",showBank:false,bank:null};

it("renders readable Excel and PDF files from one snapshot", async()=>{
 const excel=await renderExcel(snapshot); const pdf=await renderPdf(snapshot);
 expect(excel.subarray(0,2).toString()).toBe("PK");
 expect(pdf.subarray(0,4).toString()).toBe("%PDF");
 expect(excel.length).toBeGreaterThan(3000); expect(pdf.length).toBeGreaterThan(1000);
});
