"use server";
import { revalidatePath } from "next/cache";
import { saveBank, saveCompany, savePayment } from "@/modules/settings/service";
import { saveProduct } from "@/modules/products/service";

const text = (f: FormData, n: string) => String(f.get(n) ?? "").trim();
export async function companyAction(f:FormData){ saveCompany({company:text(f,"company"),address:text(f,"address"),phone:text(f,"phone"),email:text(f,"email")}); revalidatePath("/settings"); }
export async function productAction(f:FormData){ saveProduct({code:text(f,"code"),nameEn:text(f,"nameEn"),nameZh:text(f,"nameZh"),description:text(f,"description"),unit:text(f,"unit")}); revalidatePath("/settings"); }
export async function paymentAction(f:FormData){ savePayment({label:text(f,"label"),body:text(f,"body")}); revalidatePath("/settings"); }
export async function bankAction(f:FormData){ saveBank({label:text(f,"label"),accountName:text(f,"accountName"),accountNumber:text(f,"accountNumber"),swift:text(f,"swift"),bankName:text(f,"bankName"),bankAddress:text(f,"bankAddress"),country:text(f,"country"),bankCode:text(f,"bankCode"),branchCode:text(f,"branchCode")}); revalidatePath("/settings"); }
