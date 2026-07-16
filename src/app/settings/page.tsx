import Link from "next/link";
import { getSettings } from "@/modules/settings/service";
import { listProducts } from "@/modules/products/service";
import { bankAction, companyAction, paymentAction, productAction } from "./actions";

export const dynamic = "force-dynamic";
const Field=({name,label,required=false}:{name:string;label:string;required?:boolean})=><label>{label}<input name={name} required={required}/></label>;
export default function Settings(){ const settings=getSettings() as any; const products=listProducts("",true) as any[]; return <main className="wide"><header><Link href="/">← 首页</Link><h1>简易设置</h1></header><p className="warning">MVP 无账号权限，仅限受控内网使用</p><div className="settings-grid">
  <section className="panel"><h2>公司资料</h2><form action={companyAction} className="form-grid"><Field name="company" label="公司名称" required/><Field name="address" label="地址" required/><Field name="phone" label="电话" required/><Field name="email" label="邮箱"/><button>保存公司资料</button></form>{settings.company&&<small>当前：{settings.company.company}</small>}</section>
  <section className="panel"><h2>新增产品</h2><form action={productAction} className="form-grid"><Field name="code" label="产品编码" required/><Field name="nameEn" label="英文名称" required/><Field name="nameZh" label="中文名称"/><Field name="description" label="规格描述"/><Field name="unit" label="单位" required/><button>添加产品</button></form><ul>{products.map(p=><li key={p.id}>{p.code} · {p.name_en}</li>)}</ul></section>
  <section className="panel"><h2>付款方式</h2><form action={paymentAction} className="form-grid"><Field name="label" label="名称" required/><label>英文说明<textarea name="body" required/></label><button>添加付款方式</button></form><ul>{settings.payments.map((p:any)=><li key={p.id}>{p.label}</li>)}</ul></section>
  <section className="panel"><h2>银行账户</h2><form action={bankAction} className="form-grid"><Field name="label" label="内部名称" required/><Field name="accountName" label="账户名称" required/><Field name="accountNumber" label="账号" required/><Field name="swift" label="SWIFT/BIC" required/><Field name="bankName" label="银行名称" required/><Field name="bankAddress" label="银行地址"/><Field name="country" label="国家/地区"/><Field name="bankCode" label="Bank Code"/><Field name="branchCode" label="Branch Code"/><button>添加银行账户</button></form><ul>{settings.banks.map((b:any)=><li key={b.id}>{b.label}</li>)}</ul></section>
</div></main> }
