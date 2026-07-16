"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { saveDraftAction } from "@/app/documents/actions";
import { formatMoney, parseMoney } from "@/lib/money";
import { calculateTotals } from "@/modules/documents/calculation";
import type { DocumentType } from "@/modules/documents/types";

type Product = { id:string; code:string; name_en:string; description?:string; unit:string; image_key?:string; reference_price_minor?:number; reference_currency?:string };
type Settings = { company?:any; payments:any[]; banks:any[]; defaults?:{currency:string;tradeTerm:string;validDays:number;delivery:string;notes:string} };

export function DocumentEditor({ products, settings, initial, documentId, customers=[] }:{ products:Product[]; settings:Settings; initial?:any; documentId?:string; customers?:any[] }) {
  const [type,setType]=useState<DocumentType>(initial?.type??"QUOTATION");
  const [buyer,setBuyer]=useState(initial?.buyer??{company:"",address:"",contact:"",email:"",phone:"",country:"",destination:""});
  const [lines,setLines]=useState<any[]>(initial?.lines?.map((line:any)=>({...line,price:formatMoney(line.unitPriceMinor)}))??[]);
  const [fees,setFees]=useState({freight:formatMoney(initial?.freightMinor??0),other:formatMoney(initial?.otherFeesMinor??0),discount:formatMoney(initial?.discountMinor??0)});
  const [currency,setCurrency]=useState(initial?.currency??settings.defaults?.currency??"USD");
  const [trade,setTrade]=useState(initial?.tradeTerm??settings.defaults?.tradeTerm??"FOB");
  const [payment,setPayment]=useState(initial?.paymentTerm??"");
  const [paymentNote,setPaymentNote]=useState(initial?.paymentNote??"");
  const [delivery,setDelivery]=useState(initial?.delivery??settings.defaults?.delivery??"");
  const [validUntil,setValidUntil]=useState(()=>{if(initial?.validUntil)return initial.validUntil;const date=new Date();date.setDate(date.getDate()+(settings.defaults?.validDays??30));return date.toISOString().slice(0,10)});
  const [notes,setNotes]=useState(initial?.notes??settings.defaults?.notes??"");
  const [showBank,setShowBank]=useState(initial?.showBank??false);
  const [bankId,setBankId]=useState(()=>settings.banks.find((bank)=>bank.account_number===initial?.bank?.accountNumber)?.id??"");
  const [dirty,setDirty]=useState(false);

  useEffect(()=>{
    const warn=(event:BeforeUnloadEvent)=>{ if(dirty){ event.preventDefault(); event.returnValue=""; } };
    window.addEventListener("beforeunload",warn);
    return()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);

  const totals=useMemo(()=>calculateTotals({
    lines:lines.map((line)=>({quantity:Number(line.quantity)||0.01,unitPriceMinor:parseMoney(line.price||"0")})),
    freightMinor:parseMoney(fees.freight||"0"), otherFeesMinor:parseMoney(fees.other||"0"), discountMinor:parseMoney(fees.discount||"0"),
  }),[lines,fees]);

  const add=(product:Product)=>{
    setLines([...lines,{productCode:product.code,description:[product.name_en,product.description].filter(Boolean).join(" · "),quantity:1,unit:product.unit,price:formatMoney(product.reference_price_minor??0),productImageKey:product.image_key}]);
    if(product.reference_currency)setCurrency(product.reference_currency);
  };
  const move=(index:number,direction:-1|1)=>{const target=index+direction;if(target<0||target>=lines.length)return;const next=[...lines];[next[index],next[target]]=[next[target],next[index]];setLines(next)};
  const selectedBank=settings.banks.find((bank)=>bank.id===bankId);
  const payload={
    type,date:new Date().toISOString().slice(0,10),validUntil,currency,
    seller:{company:settings.company?.company??"",address:settings.company?.address??"",phone:settings.company?.phone??"",email:settings.company?.email??""},buyer,
    lines:lines.map((line)=>({productCode:line.productCode,description:line.description,quantity:Number(line.quantity),unit:line.unit,unitPriceMinor:parseMoney(line.price||"0"),...(type==="QUOTATION"&&line.productImageKey?{productImageKey:line.productImageKey}:{})})),
    freightMinor:parseMoney(fees.freight||"0"),otherFeesMinor:parseMoney(fees.other||"0"),discountMinor:parseMoney(fees.discount||"0"),tradeTerm:trade,paymentTerm:payment,paymentNote,delivery,notes,
    showBank:type==="PI"&&showBank,
    bank:selectedBank?{accountName:selectedBank.account_name,accountNumber:selectedBank.account_number,swift:selectedBank.swift,bankName:selectedBank.bank_name,bankAddress:selectedBank.bank_address,country:selectedBank.country,bankCode:selectedBank.bank_code,branchCode:selectedBank.branch_code}:null,
  };

  return <form action={saveDraftAction} className="editor" onChange={()=>setDirty(true)} onSubmit={()=>setDirty(false)}>
    <input type="hidden" name="payload" value={JSON.stringify(payload)}/>{documentId&&<input type="hidden" name="documentId" value={documentId}/>} 
    <section className="editor-form">
      <div className="toolbar"><label>单据类型<select value={type} onChange={(event)=>setType(event.target.value as DocumentType)}><option value="QUOTATION">报价单</option><option value="PI">PI</option></select></label><button type="submit">保存草稿</button></div>
      <div className="panel"><h2>客户信息</h2><div className="form-grid">
        {Object.entries({company:"客户公司",address:"地址",contact:"联系人",email:"邮箱",phone:"电话",country:"国家/地区",destination:"目的地"}).map(([key,label])=><label key={key}>{label}<input list={key==="company"?"customer-list":undefined} value={buyer[key]??""} onChange={(event)=>{const value=event.target.value;const match=key==="company"?customers.find((customer)=>customer.company===value):undefined;setBuyer(match?{company:match.company,address:match.address,contact:match.contact??"",email:match.email??"",phone:match.phone??"",country:match.country??"",destination:match.destination??""}:{...buyer,[key]:value})}} required={key==="company"||key==="address"}/></label>)}
        <datalist id="customer-list">{customers.map((customer)=><option key={customer.id} value={customer.company}/>)}</datalist>
      </div></div>
      <div className="panel"><h2>产品</h2><div className="product-picker">{products.map((product)=><button type="button" className="ghost" key={product.id} onClick={()=>add(product)}>＋ {product.code} {product.name_en}</button>)}</div>
        {lines.map((line,index)=><div className="line" key={`${line.productCode}-${index}`}><b>{line.productCode}</b><span>{line.description}</span><input aria-label={lines.length===1?"数量":`数量 ${index+1}`} type="number" min="0.01" step="0.01" value={line.quantity} onChange={(event)=>setLines(lines.map((item,itemIndex)=>itemIndex===index?{...item,quantity:event.target.value}:item))}/><input aria-label={lines.length===1?"单价":`单价 ${index+1}`} value={line.price} onChange={(event)=>setLines(lines.map((item,itemIndex)=>itemIndex===index?{...item,price:event.target.value}:item))}/><span className="line-actions"><button type="button" className="small" aria-label={`上移 ${index+1}`} disabled={index===0} onClick={()=>move(index,-1)}>↑</button><button type="button" className="small" aria-label={`下移 ${index+1}`} disabled={index===lines.length-1} onClick={()=>move(index,1)}>↓</button><button type="button" className="danger" onClick={()=>setLines(lines.filter((_,itemIndex)=>itemIndex!==index))}>删除</button></span></div>)}
      </div>
      <div className="panel"><h2>费用与条款</h2><div className="form-grid">
        <label>币种<input value={currency} onChange={(event)=>setCurrency(event.target.value.toUpperCase())}/></label><label>贸易条款<input value={trade} onChange={(event)=>setTrade(event.target.value)}/></label>
        {([['freight','运费'],['other','其他费用'],['discount','折扣']] as const).map(([key,label])=><label key={key}>{label}<input value={fees[key]} onChange={(event)=>setFees({...fees,[key]:event.target.value})}/></label>)}
        <label>付款方式<select value={payment} onChange={(event)=>{setPayment(event.target.value);setPaymentNote(event.target.value)}}><option value="">请选择</option>{settings.payments.map((item)=><option key={item.id} value={item.body}>{item.label}</option>)}</select></label>
        <label>付款说明<textarea value={paymentNote} onChange={(event)=>setPaymentNote(event.target.value)}/></label><label>有效期<input type="date" value={validUntil} onChange={(event)=>setValidUntil(event.target.value)}/></label><label>交付周期<input value={delivery} onChange={(event)=>setDelivery(event.target.value)}/></label><label>备注<textarea value={notes} onChange={(event)=>setNotes(event.target.value)}/></label>
        {type==="PI"&&<><label className="check"><input type="checkbox" checked={showBank} onChange={(event)=>setShowBank(event.target.checked)}/>显示银行信息</label>{showBank&&<label>银行账户<select value={bankId} onChange={(event)=>setBankId(event.target.value)} required><option value="">请选择</option>{settings.banks.map((bank)=><option key={bank.id} value={bank.id}>{bank.label}</option>)}</select></label>}</>}
      </div></div>
    </section>
    <aside className="preview"><p className="doc-company">{settings.company?.company||"Co., Ltd."}</p><p>{settings.company?.address}</p><h2>{type==="PI"?"PROFORMA INVOICE":"QUOTATION"}</h2><p>DATE: {payload.date}</p>{validUntil&&<p>VALID UNTIL: {validUntil}</p>}<p><b>To Buyer:</b> {buyer.company}</p>
      <table><thead><tr>{type==="QUOTATION"&&<th>Image</th>}<th>No.</th><th>Description of goods</th><th>Unit {trade} Price {currency}</th><th>Qty</th><th>Total Amount</th></tr></thead><tbody>{lines.map((line,index)=><tr key={index}>{type==="QUOTATION"&&<td>{line.productImageKey?<Image className="preview-image" width={72} height={72} src={`/product-images?key=${encodeURIComponent(line.productImageKey)}`} alt={line.productCode}/>:<span className="image-placeholder">暂无图片</span>}</td>}<td>{index+1}</td><td>{line.productCode}<br/>{line.description}</td><td>{line.price}</td><td>{line.quantity}</td><td>{formatMoney(Math.round(Number(line.quantity)*parseMoney(line.price||"0")))}</td></tr>)}</tbody></table>
      <p className="total">SUBTOTAL ({currency}): {formatMoney(totals.subtotalMinor)}</p>{fees.freight!=="0.00"&&<p className="total">FREIGHT: {fees.freight}</p>}{fees.other!=="0.00"&&<p className="total">OTHER FEES: {fees.other}</p>}{fees.discount!=="0.00"&&<p className="total">DISCOUNT: -{fees.discount}</p>}<p className="total">TOTAL AMOUNT ({currency}): {formatMoney(totals.totalMinor)}</p>
      <p><b>Payment Term:</b> {paymentNote||payment}</p>{delivery&&<p><b>Delivery:</b> {delivery}</p>}{notes&&<p><b>Notes:</b> {notes}</p>}{type==="PI"&&showBank&&selectedBank&&<div><b>Bank:</b><p>{selectedBank.account_name}<br/>{selectedBank.account_number}<br/>{selectedBank.swift}</p></div>}
    </aside>
  </form>;
}
