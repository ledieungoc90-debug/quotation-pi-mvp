"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveBank, saveCompany, savePayment } from "@/modules/settings/service";
import { getProduct, saveProduct, setProductActive } from "@/modules/products/service";
import { createPrivateStorage } from "@/lib/storage";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";

const text = (f: FormData, n: string) => String(f.get(n) ?? "").trim();
export async function companyAction(f:FormData){ saveCompany({company:text(f,"company"),address:text(f,"address"),phone:text(f,"phone"),email:text(f,"email")}); revalidatePath("/settings"); }
export async function productAction(f:FormData){
 const id=text(f,"id")||undefined; const existing=id?getProduct(id):undefined; const file=f.get("image"); let imageKey:string|undefined=existing?.image_key??undefined;
 if(file instanceof File&&file.size){if(file.size>5*1024*1024)throw new Error("产品图片不能超过 5MB");const extensions:Record<string,string>={"image/png":"png","image/jpeg":"jpg"};const ext=extensions[file.type];if(!ext)throw new Error("产品图片仅支持 PNG 或 JPEG");imageKey=`products/${randomUUID()}.${ext}`;const storage=createPrivateStorage(resolve(/* turbopackIgnore: true */ process.env.PRIVATE_STORAGE_DIR??"./data/files"));await storage.put(imageKey,Buffer.from(await file.arrayBuffer()));}
 saveProduct({code:text(f,"code"),nameEn:text(f,"nameEn"),nameZh:text(f,"nameZh"),description:text(f,"description"),unit:text(f,"unit"),imageKey,active:existing?Boolean(existing.active):true},id); revalidatePath("/settings"); if(id)redirect("/settings");
}
export async function productActiveAction(f:FormData){setProductActive(text(f,"id"),text(f,"active")==="true");revalidatePath("/settings");}
export async function paymentAction(f:FormData){ savePayment({label:text(f,"label"),body:text(f,"body")}); revalidatePath("/settings"); }
export async function bankAction(f:FormData){ saveBank({label:text(f,"label"),accountName:text(f,"accountName"),accountNumber:text(f,"accountNumber"),swift:text(f,"swift"),bankName:text(f,"bankName"),bankAddress:text(f,"bankAddress"),country:text(f,"country"),bankCode:text(f,"bankCode"),branchCode:text(f,"branchCode")}); revalidatePath("/settings"); }
