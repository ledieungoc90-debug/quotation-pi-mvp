"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { saveDraftAction } from "@/app/documents/actions";
import { formatMoney, parseMoney } from "@/lib/money";
import { calculateTotals } from "@/modules/documents/calculation";
import type { DocumentType } from "@/modules/documents/types";

type Product = { id:string; code:string; name_en:string; description?:string; unit:string; image_key?:string; reference_price_minor?:number; reference_currency?:string };
type Settings = { defaults?:{currency:string;tradeTerm:string;validDays:number;delivery:string;notes:string} };
type CompanyBundle={company:any;payments:any[];banks:any[];defaultPaymentId:string|null;defaultBankId:string|null};

export function DocumentEditor({ products, settings, companyBundles, preferredCompanyId, initial, documentId, customers=[] }:{ products:Product[]; settings:Settings; companyBundles:CompanyBundle[]; preferredCompanyId?:string; initial?:any; documentId?:string; customers?:any[] }) {
  const initialCompanyId=initial?.sourceCompanyId??preferredCompanyId??companyBundles[0]?.company.id??"";
  const initialBundle=companyBundles.find((bundle)=>bundle.company.id===initialCompanyId)??companyBundles[0];
  const [type,setType]=useState<DocumentType>(initial?.type??"QUOTATION");
  const [companyId,setCompanyId]=useState(initialCompanyId);
  const [seller,setSeller]=useState(initial?.seller??{company:initialBundle?.company.company??"",address:initialBundle?.company.address??"",contact:initialBundle?.company.contact??"",phone:initialBundle?.company.phone??"",email:initialBundle?.company.email??"",logoKey:initialBundle?.company.logo_key??undefined});
  const [buyer,setBuyer]=useState(initial?.buyer??{company:"",address:"",contact:"",email:"",phone:"",country:"",destination:""});
  const [lines,setLines]=useState<any[]>(initial?.lines?.map((line:any)=>({...line,price:formatMoney(line.unitPriceMinor)}))??[]);
  const [fees,setFees]=useState({freight:formatMoney(initial?.freightMinor??0),other:formatMoney(initial?.otherFeesMinor??0),discount:formatMoney(initial?.discountMinor??0)});
  const [currency,setCurrency]=useState(initial?.currency??settings.defaults?.currency??"USD");
  const [trade,setTrade]=useState(initial?.tradeTerm??settings.defaults?.tradeTerm??"FOB");
  const [paymentId,setPaymentId]=useState(initial?.sourcePaymentId??initialBundle?.defaultPaymentId??"");
  const defaultPayment=initialBundle?.payments.find((item)=>item.id===(initial?.sourcePaymentId??initialBundle?.defaultPaymentId));
  const [payment,setPayment]=useState(initial?.paymentTerm??defaultPayment?.body??"");
  const [paymentNote,setPaymentNote]=useState(initial?.paymentNote??defaultPayment?.body??"");
  const [delivery,setDelivery]=useState(initial?.delivery??settings.defaults?.delivery??"");
  const [validUntil,setValidUntil]=useState(()=>{if(initial?.validUntil)return initial.validUntil;const date=new Date();date.setDate(date.getDate()+(settings.defaults?.validDays??30));return date.toISOString().slice(0,10)});
  const [notes,setNotes]=useState(initial?.notes??settings.defaults?.notes??"");
  const [showBank,setShowBank]=useState(initial?.showBank??false);
  const [bankId,setBankId]=useState(initial?.sourceBankId??initialBundle?.defaultBankId??"");
  const defaultBank=initialBundle?.banks.find((item)=>item.id===(initial?.sourceBankId??initialBundle?.defaultBankId));
  const toBank=(item:any)=>item?{accountName:item.account_name,accountNumber:item.account_number,swift:item.swift,bankName:item.bank_name,bankAddress:item.bank_address??"",country:item.country??"",bankCode:item.bank_code??"",branchCode:item.branch_code??""}:null;
  const [bank,setBank]=useState<any>(initial?.bank??toBank(defaultBank));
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
  const currentBundle=companyBundles.find((bundle)=>bundle.company.id===companyId)??initialBundle;
  const changeCompany=(nextId:string)=>{const bundle=companyBundles.find((item)=>item.company.id===nextId);if(!bundle)return;setCompanyId(nextId);setSeller({company:bundle.company.company,address:bundle.company.address,contact:bundle.company.contact??"",phone:bundle.company.phone,email:bundle.company.email??"",logoKey:bundle.company.logo_key??undefined});const nextPayment=bundle.payments.find((item)=>item.id===bundle.defaultPaymentId);setPaymentId(nextPayment?.id??"");setPayment(nextPayment?.body??"");setPaymentNote(nextPayment?.body??"");const nextBank=bundle.banks.find((item)=>item.id===bundle.defaultBankId);setBankId(nextBank?.id??"");setBank(toBank(nextBank));};
  const payload={
    type,date:new Date().toISOString().slice(0,10),validUntil,currency,sourceCompanyId:companyId,sourcePaymentId:paymentId||undefined,sourceBankId:showBank&&bankId?bankId:undefined,
    seller,buyer,
    lines:lines.map((line)=>({productCode:line.productCode,description:line.description,quantity:Number(line.quantity),unit:line.unit,unitPriceMinor:parseMoney(line.price||"0"),...(type==="QUOTATION"&&line.productImageKey?{productImageKey:line.productImageKey}:{})})),
    freightMinor:parseMoney(fees.freight||"0"),otherFeesMinor:parseMoney(fees.other||"0"),discountMinor:parseMoney(fees.discount||"0"),tradeTerm:trade,paymentTerm:payment,paymentNote,delivery,notes,
    showBank:type==="PI"&&showBank,
    bank:showBank?bank:null,
  };

  return <form action={saveDraftAction} className="editor" onChange={()=>setDirty(true)} onSubmit={()=>setDirty(false)}>
    <input type="hidden" name="payload" value={JSON.stringify(payload)}/>{documentId&&<input type="hidden" name="documentId" value={documentId}/>} 
    <section className="editor-form">
      <div className="toolbar"><label>单据类型<select value={type} onChange={(event)=>setType(event.target.value as DocumentType)}><option value="QUOTATION">报价单</option><option value="PI">PI</option></select></label><button type="submit">保存草稿</button></div>
      <div className="panel"><h2>公司抬头</h2><div className="form-grid"><label>开票/报价公司<select value={companyId} onChange={(event)=>changeCompany(event.target.value)} required><option value="">请选择公司</option>{companyBundles.map((bundle)=><option key={bundle.company.id} value={bundle.company.id}>{bundle.company.internal_name}</option>)}</select></label>{Object.entries({company:"公司抬头",address:"公司地址",contact:"公司联系人",phone:"公司电话",email:"公司邮箱"}).map(([key,label])=><label key={key}>{label}<input value={seller[key]??""} onChange={(event)=>setSeller({...seller,[key]:event.target.value})} required={key==="company"||key==="address"||key==="phone"}/></label>)}</div></div>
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
        <label>付款方式<select value={paymentId} onChange={(event)=>{const item=currentBundle?.payments.find((candidate)=>candidate.id===event.target.value);setPaymentId(event.target.value);setPayment(item?.body??"");setPaymentNote(item?.body??"")}}><option value="">请选择</option>{currentBundle?.payments.map((item)=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>付款说明<textarea value={paymentNote} onChange={(event)=>setPaymentNote(event.target.value)}/></label><label>有效期<input type="date" value={validUntil} onChange={(event)=>setValidUntil(event.target.value)}/></label><label>交付周期<input value={delivery} onChange={(event)=>setDelivery(event.target.value)}/></label><label>备注<textarea value={notes} onChange={(event)=>setNotes(event.target.value)}/></label>
        {type==="PI"&&<><label className="check"><input type="checkbox" checked={showBank} onChange={(event)=>setShowBank(event.target.checked)}/>显示银行信息</label>{showBank&&<><label>银行账户<select value={bankId} onChange={(event)=>{setBankId(event.target.value);setBank(toBank(currentBundle?.banks.find((item)=>item.id===event.target.value)))}} required><option value="">请选择</option>{currentBundle?.banks.map((item)=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>{bank&&Object.entries({accountName:"账户名称",accountNumber:"账号",swift:"SWIFT/BIC",bankName:"银行名称",bankAddress:"银行地址",country:"银行国家/地区",bankCode:"Bank Code",branchCode:"Branch Code"}).map(([key,label])=><label key={key}>{label}<input value={bank[key]??""} onChange={(event)=>setBank({...bank,[key]:event.target.value})}/></label>)}</>}</>}
      </div></div>
    </section>
    <aside className="preview">{seller.logoKey?<Image width={120} height={60} className="company-logo" src={`/product-images?key=${encodeURIComponent(seller.logoKey)}`} alt="公司 Logo"/>:null}<p className="doc-company">{seller.company||"Co., Ltd."}</p><p>{seller.address}</p><h2>{type==="PI"?"PROFORMA INVOICE":"QUOTATION"}</h2><p>DATE: {payload.date}</p>{validUntil&&<p>VALID UNTIL: {validUntil}</p>}<p><b>To Buyer:</b> {buyer.company}</p>
      <table><thead><tr>{type==="QUOTATION"&&<th>Image</th>}<th>No.</th><th>Description of goods</th><th>Unit {trade} Price {currency}</th><th>Qty</th><th>Total Amount</th></tr></thead><tbody>{lines.map((line,index)=><tr key={index}>{type==="QUOTATION"&&<td>{line.productImageKey?<Image className="preview-image" width={72} height={72} src={`/product-images?key=${encodeURIComponent(line.productImageKey)}`} alt={line.productCode}/>:<span className="image-placeholder">暂无图片</span>}</td>}<td>{index+1}</td><td>{line.productCode}<br/>{line.description}</td><td>{line.price}</td><td>{line.quantity}</td><td>{formatMoney(Math.round(Number(line.quantity)*parseMoney(line.price||"0")))}</td></tr>)}</tbody></table>
      <p className="total">SUBTOTAL ({currency}): {formatMoney(totals.subtotalMinor)}</p>{fees.freight!=="0.00"&&<p className="total">FREIGHT: {fees.freight}</p>}{fees.other!=="0.00"&&<p className="total">OTHER FEES: {fees.other}</p>}{fees.discount!=="0.00"&&<p className="total">DISCOUNT: -{fees.discount}</p>}<p className="total">TOTAL AMOUNT ({currency}): {formatMoney(totals.totalMinor)}</p>
      <p><b>Payment Term:</b> {paymentNote||payment}</p>{delivery&&<p><b>Delivery:</b> {delivery}</p>}{notes&&<p><b>Notes:</b> {notes}</p>}{type==="PI"&&showBank&&bank&&<div><b>Bank:</b><p>{bank.accountName}<br/>{bank.accountNumber}<br/>{bank.swift}</p></div>}
    </aside>
  </form>;
}
