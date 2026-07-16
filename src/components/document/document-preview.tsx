"use client";

import Image from "next/image";
import { formatMoney, parseMoney } from "@/lib/money";

export function DocumentPreview({
  payload,
  totals,
  lines,
  fees,
  trade,
  currency,
  payment,
  paymentNote,
  delivery,
  notes,
  bank,
}: {
  [key: string]: any;
}) {
  const { seller, buyer, type, validUntil, showBank } = payload;
  return (
    <div className="preview-column">
      <h2 className="preview-heading">
        {type === "PI" ? "PI 实时预览" : "报价单实时预览"}
      </h2>
      <aside className="preview document-sheet">
        {seller.logoKey ? (
          <Image width={120} height={60} className="company-logo" src={`/product-images?key=${encodeURIComponent(seller.logoKey)}`} alt="公司 Logo" />
        ) : null}
        <p className="doc-company">{seller.company || "Co., Ltd."}</p>
        <p>{seller.address}</p>
        <h2>{type === "PI" ? "PROFORMA INVOICE" : "QUOTATION"}</h2>
        <p>DATE: {payload.date}</p>
        {validUntil && <p>VALID UNTIL: {validUntil}</p>}
        <p><b>To Buyer:</b> {buyer.company}</p>
        <div className="document-table-scroll">
          <table>
            <thead><tr><th>Image</th><th>No.</th><th>Description of goods</th><th>Unit {trade} Price {currency}</th><th>Qty</th><th>Total Amount</th></tr></thead>
            <tbody>{lines.map((line: any, index: number) => <tr key={index}><td>{line.productImageKey ? <Image className="preview-image" width={72} height={72} src={`/product-images?key=${encodeURIComponent(line.productImageKey)}`} alt={line.productCode} /> : <span className="image-placeholder">暂无图片</span>}</td><td>{index + 1}</td><td>{line.productCode}<br />{line.description}</td><td>{line.price}</td><td>{line.quantity}</td><td>{formatMoney(Math.round(Number(line.quantity) * parseMoney(line.price || "0")))}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="total">SUBTOTAL ({currency}): {formatMoney(totals.subtotalMinor)}</p>
        {fees.freight !== "0.00" && <p className="total">FREIGHT: {fees.freight}</p>}
        {fees.other !== "0.00" && <p className="total">OTHER FEES: {fees.other}</p>}
        {fees.discount !== "0.00" && <p className="total">DISCOUNT: -{fees.discount}</p>}
        <p className="total">TOTAL AMOUNT ({currency}): {formatMoney(totals.totalMinor)}</p>
        <p><b>Payment Term:</b> {paymentNote || payment}</p>
        {delivery && <p><b>Delivery:</b> {delivery}</p>}
        {notes && <p><b>Notes:</b> {notes}</p>}
        {type === "PI" && showBank && bank && <div><b>Bank:</b><p>{bank.accountName}<br />{bank.accountNumber}<br />{bank.swift}</p></div>}
      </aside>
    </div>
  );
}
