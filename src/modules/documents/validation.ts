import { calculateTotals } from "./calculation";
import type { DocumentSnapshot, ValidationIssue } from "./types";

export function validateForExport(snapshot: DocumentSnapshot): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!snapshot.buyer.company.trim()) issues.push({ field: "buyer.company", message: "客户公司名称必填" });
  if (!snapshot.date) issues.push({ field: "date", message: "日期必填" });
  if (!snapshot.currency) issues.push({ field: "currency", message: "币种必填" });
  if (!snapshot.lines.length) issues.push({ field: "lines", message: "至少添加一个产品" });
  snapshot.lines.forEach((line, index) => {
    if (!line.productCode.trim()) issues.push({ field: `lines.${index}.productCode`, message: "产品编码必填" });
    if (!(line.quantity > 0)) issues.push({ field: `lines.${index}.quantity`, message: "数量必须大于零" });
    if (line.unitPriceMinor < 0) issues.push({ field: `lines.${index}.unitPriceMinor`, message: "单价不能为负数" });
    if (snapshot.type === "PI" && line.productImageKey) issues.push({ field: `lines.${index}.productImageKey`, message: "PI 不显示产品图片" });
  });
  if (snapshot.type === "PI" && snapshot.showBank && !snapshot.bank) issues.push({ field: "bank", message: "请选择银行账户" });
  try {
    const totals = calculateTotals(snapshot);
    if (JSON.stringify(totals) !== JSON.stringify(snapshot.totals)) issues.push({ field: "totals", message: "金额需要重新计算" });
  } catch (error) {
    issues.push({ field: "totals", message: error instanceof Error ? error.message : "金额无效" });
  }
  return issues;
}
