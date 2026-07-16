"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { saveDraftAction } from "@/app/documents/actions";
import { formatMoney, parseMoney } from "@/lib/money";
import { calculateTotals } from "@/modules/documents/calculation";
import type { DocumentType } from "@/modules/documents/types";
import { CompanyFields } from "./company-fields";
import { PaymentBankFields } from "./payment-bank-fields";
import { ProductPicker } from "./product-picker";
import {
  createLineFromProduct,
  type ProductOption,
} from "./product-picker-model";
import { DocumentLineEditor } from "./document-line-editor";
import { WorkspaceToolbar } from "./workspace-toolbar";
import { CustomerSection } from "./customer-section";
import { ProductSection } from "./product-section";
import { TermsSection } from "./terms-section";
import { DocumentPreview } from "./document-preview";

type Product = ProductOption;
type Settings = {
  defaults?: {
    currency: string;
    tradeTerm: string;
    validDays: number;
    delivery: string;
    notes: string;
  };
};
type CompanyBundle = {
  company: any;
  payments: any[];
  banks: any[];
  defaultPaymentId: string | null;
  defaultBankId: string | null;
};

export function DocumentEditor({
  products,
  settings,
  companyBundles,
  preferredCompanyId,
  initial,
  documentId,
  customers = [],
}: {
  products: Product[];
  settings: Settings;
  companyBundles: CompanyBundle[];
  preferredCompanyId?: string;
  initial?: any;
  documentId?: string;
  customers?: any[];
}) {
  const initialCompanyId =
    initial?.sourceCompanyId ??
    preferredCompanyId ??
    companyBundles[0]?.company.id ??
    "";
  const initialBundle =
    companyBundles.find((bundle) => bundle.company.id === initialCompanyId) ??
    companyBundles[0];
  const [type, setType] = useState<DocumentType>(initial?.type ?? "QUOTATION");
  const [companyId, setCompanyId] = useState(initialCompanyId);
  const [seller, setSeller] = useState(
    initial?.seller ?? {
      company: initialBundle?.company.company ?? "",
      address: initialBundle?.company.address ?? "",
      contact: initialBundle?.company.contact ?? "",
      phone: initialBundle?.company.phone ?? "",
      email: initialBundle?.company.email ?? "",
      logoKey: initialBundle?.company.logo_key ?? undefined,
    },
  );
  const [buyer, setBuyer] = useState(
    initial?.buyer ?? {
      company: "",
      address: "",
      contact: "",
      email: "",
      phone: "",
      country: "",
      destination: "",
    },
  );
  const [lines, setLines] = useState<any[]>(
    initial?.lines?.map((line: any) => ({
      ...line,
      price: formatMoney(line.unitPriceMinor),
    })) ?? [],
  );
  const [fees, setFees] = useState({
    freight: formatMoney(initial?.freightMinor ?? 0),
    other: formatMoney(initial?.otherFeesMinor ?? 0),
    discount: formatMoney(initial?.discountMinor ?? 0),
  });
  const [currency, setCurrency] = useState(
    initial?.currency ?? settings.defaults?.currency ?? "USD",
  );
  const [trade, setTrade] = useState(
    initial?.tradeTerm ?? settings.defaults?.tradeTerm ?? "FOB",
  );
  const [paymentId, setPaymentId] = useState(
    initial?.sourcePaymentId ?? initialBundle?.defaultPaymentId ?? "",
  );
  const defaultPayment = initialBundle?.payments.find(
    (item) =>
      item.id === (initial?.sourcePaymentId ?? initialBundle?.defaultPaymentId),
  );
  const [payment, setPayment] = useState(
    initial?.paymentTerm ?? defaultPayment?.body ?? "",
  );
  const [paymentNote, setPaymentNote] = useState(
    initial?.paymentNote ?? defaultPayment?.body ?? "",
  );
  const [delivery, setDelivery] = useState(
    initial?.delivery ?? settings.defaults?.delivery ?? "",
  );
  const [validUntil, setValidUntil] = useState(() => {
    if (initial?.validUntil) return initial.validUntil;
    const date = new Date();
    date.setDate(date.getDate() + (settings.defaults?.validDays ?? 30));
    return date.toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState(
    initial?.notes ?? settings.defaults?.notes ?? "",
  );
  const [showBank, setShowBank] = useState(initial?.showBank ?? false);
  const [bankId, setBankId] = useState(
    initial?.sourceBankId ?? initialBundle?.defaultBankId ?? "",
  );
  const defaultBank = initialBundle?.banks.find(
    (item) =>
      item.id === (initial?.sourceBankId ?? initialBundle?.defaultBankId),
  );
  const toBank = (item: any) =>
    item
      ? {
          accountName: item.account_name,
          accountNumber: item.account_number,
          swift: item.swift,
          bankName: item.bank_name,
          bankAddress: item.bank_address ?? "",
          country: item.country ?? "",
          bankCode: item.bank_code ?? "",
          branchCode: item.branch_code ?? "",
        }
      : null;
  const [bank, setBank] = useState<any>(initial?.bank ?? toBank(defaultBank));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const totals = useMemo(
    () =>
      calculateTotals({
        lines: lines.map((line) => ({
          quantity: Number(line.quantity) || 0.01,
          unitPriceMinor: parseMoney(line.price || "0"),
        })),
        freightMinor: parseMoney(fees.freight || "0"),
        otherFeesMinor: parseMoney(fees.other || "0"),
        discountMinor: parseMoney(fees.discount || "0"),
      }),
    [lines, fees],
  );

  const add = (product: Product) => {
    setLines([...lines, createLineFromProduct(product)]);
    if (product.reference_currency) setCurrency(product.reference_currency);
  };
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= lines.length) return;
    const next = [...lines];
    [next[index], next[target]] = [next[target], next[index]];
    setLines(next);
  };
  const currentBundle =
    companyBundles.find((bundle) => bundle.company.id === companyId) ??
    initialBundle;
  const changeCompany = (nextId: string) => {
    const bundle = companyBundles.find((item) => item.company.id === nextId);
    if (!bundle) return;
    setCompanyId(nextId);
    setSeller({
      company: bundle.company.company,
      address: bundle.company.address,
      contact: bundle.company.contact ?? "",
      phone: bundle.company.phone,
      email: bundle.company.email ?? "",
      logoKey: bundle.company.logo_key ?? undefined,
    });
    const nextPayment = bundle.payments.find(
      (item) => item.id === bundle.defaultPaymentId,
    );
    setPaymentId(nextPayment?.id ?? "");
    setPayment(nextPayment?.body ?? "");
    setPaymentNote(nextPayment?.body ?? "");
    const nextBank = bundle.banks.find(
      (item) => item.id === bundle.defaultBankId,
    );
    setBankId(nextBank?.id ?? "");
    setBank(toBank(nextBank));
  };
  const payload = {
    type,
    date: new Date().toISOString().slice(0, 10),
    validUntil,
    currency,
    sourceCompanyId: companyId,
    sourcePaymentId: paymentId || undefined,
    sourceBankId: showBank && bankId ? bankId : undefined,
    seller,
    buyer,
    lines: lines.map((line) => ({
      productId: line.productId,
      productCode: line.productCode,
      description: line.description,
      quantity: Number(line.quantity),
      unit: line.unit,
      unitPriceMinor: parseMoney(line.price || "0"),
      ...(line.productImageKey
        ? { productImageKey: line.productImageKey }
        : {}),
    })),
    freightMinor: parseMoney(fees.freight || "0"),
    otherFeesMinor: parseMoney(fees.other || "0"),
    discountMinor: parseMoney(fees.discount || "0"),
    tradeTerm: trade,
    paymentTerm: payment,
    paymentNote,
    delivery,
    notes,
    showBank: type === "PI" && showBank,
    bank: showBank ? bank : null,
  };
  const companyComplete = Boolean(
    seller.company.trim() && seller.address.trim() && seller.phone.trim(),
  );

  return (
    <form
      action={saveDraftAction}
      className="editor"
      onChange={() => setDirty(true)}
      onSubmit={() => setDirty(false)}
    >
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />
      {documentId && (
        <input type="hidden" name="documentId" value={documentId} />
      )}
      <section className="editor-form">
        <WorkspaceToolbar
          type={type}
          dirty={dirty}
          companyComplete={companyComplete}
          onTypeChange={setType}
        />
        <CustomerSection
          buyer={buyer}
          customers={customers}
          onChange={setBuyer}
        />
        <ProductSection products={products} lines={lines} onAdd={add} onLineChange={(index,next)=>setLines(lines.map((item,itemIndex)=>itemIndex===index?next:item))} onRemove={(index)=>setLines(lines.filter((_,itemIndex)=>itemIndex!==index))} onMove={move}/>
        <TermsSection currency={currency} setCurrency={setCurrency} trade={trade} setTrade={setTrade} fees={fees} setFees={setFees} type={type} bundle={currentBundle} paymentId={paymentId} onPaymentChange={(id:string)=>{const item=currentBundle?.payments.find((candidate)=>candidate.id===id);setPaymentId(id);setPayment(item?.body??"");setPaymentNote(item?.body??"")}} paymentNote={paymentNote} setPaymentNote={setPaymentNote} showBank={showBank} setShowBank={setShowBank} bankId={bankId} onBankChange={(id:string)=>{setBankId(id);setBank(toBank(currentBundle?.banks.find((item)=>item.id===id)))}} bank={bank} setBank={setBank} validUntil={validUntil} setValidUntil={setValidUntil} delivery={delivery} setDelivery={setDelivery} notes={notes} setNotes={setNotes}/>
        <CompanyFields
          bundles={companyBundles}
          companyId={companyId}
          onCompanyChange={changeCompany}
          seller={seller}
          onSellerChange={setSeller}
        />
      </section>
      <DocumentPreview payload={payload} totals={totals} lines={lines} fees={fees} trade={trade} currency={currency} payment={payment} paymentNote={paymentNote} delivery={delivery} notes={notes} bank={bank}/>
      {false&&<><aside className="preview">
        {seller.logoKey ? (
          <Image
            width={120}
            height={60}
            className="company-logo"
            src={`/product-images?key=${encodeURIComponent(seller.logoKey)}`}
            alt="公司 Logo"
          />
        ) : null}
        <p className="doc-company">{seller.company || "Co., Ltd."}</p>
        <p>{seller.address}</p>
        <h2>{type === "PI" ? "PROFORMA INVOICE" : "QUOTATION"}</h2>
        <p>DATE: {payload.date}</p>
        {validUntil && <p>VALID UNTIL: {validUntil}</p>}
        <p>
          <b>To Buyer:</b> {buyer.company}
        </p>
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>No.</th>
              <th>Description of goods</th>
              <th>
                Unit {trade} Price {currency}
              </th>
              <th>Qty</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index}>
                <td>
                  {line.productImageKey ? (
                    <Image
                      className="preview-image"
                      width={72}
                      height={72}
                      src={`/product-images?key=${encodeURIComponent(line.productImageKey)}`}
                      alt={line.productCode}
                    />
                  ) : (
                    <span className="image-placeholder">暂无图片</span>
                  )}
                </td>
                <td>{index + 1}</td>
                <td>
                  {line.productCode}
                  <br />
                  {line.description}
                </td>
                <td>{line.price}</td>
                <td>{line.quantity}</td>
                <td>
                  {formatMoney(
                    Math.round(
                      Number(line.quantity) * parseMoney(line.price || "0"),
                    ),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="total">
          SUBTOTAL ({currency}): {formatMoney(totals.subtotalMinor)}
        </p>
        {fees.freight !== "0.00" && (
          <p className="total">FREIGHT: {fees.freight}</p>
        )}
        {fees.other !== "0.00" && (
          <p className="total">OTHER FEES: {fees.other}</p>
        )}
        {fees.discount !== "0.00" && (
          <p className="total">DISCOUNT: -{fees.discount}</p>
        )}
        <p className="total">
          TOTAL AMOUNT ({currency}): {formatMoney(totals.totalMinor)}
        </p>
        <p>
          <b>Payment Term:</b> {paymentNote || payment}
        </p>
        {delivery && (
          <p>
            <b>Delivery:</b> {delivery}
          </p>
        )}
        {notes && (
          <p>
            <b>Notes:</b> {notes}
          </p>
        )}
        {type === "PI" && showBank && bank && (
          <div>
            <b>Bank:</b>
            <p>
              {bank.accountName}
              <br />
              {bank.accountNumber}
              <br />
              {bank.swift}
            </p>
          </div>
        )}
      </aside></>}
    </form>
  );
}
