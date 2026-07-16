import { expect, it } from "vitest";
import { validateForExport } from "@/modules/documents/validation";
import type { DocumentSnapshot } from "@/modules/documents/types";

const base: DocumentSnapshot = {
  type: "PI", number: "PI-20260716-0001", date: "2026-07-16", currency: "USD",
  seller: { company: "Seller Ltd", address: "Shenzhen", phone: "1" },
  buyer: { company: "Buyer Ltd", address: "London" },
  lines: [{ productCode: "BAG-001", description: "Bag", quantity: 2, unit: "PCS", unitPriceMinor: 1000 }],
  freightMinor: 100, otherFeesMinor: 0, discountMinor: 0,
  totals: { subtotalMinor: 2000, freightMinor: 100, otherFeesMinor: 0, discountMinor: 0, totalMinor: 2100 },
  tradeTerm: "FOB", paymentTerm: "T/T", delivery: "15 days", showBank: false, bank: null,
};

it("accepts a complete PI and conditionally requires bank details", () => {
  expect(validateForExport(base)).toEqual([]);
  expect(validateForExport({ ...base, showBank: true }).map((x) => x.field)).toContain("bank");
});

it("rejects product images in PI snapshots", () => {
  const snapshot = { ...base, lines: [{ ...base.lines[0], productImageKey: "x.png" }] };
  expect(validateForExport(snapshot).map((x) => x.field)).toContain("lines.0.productImageKey");
});
