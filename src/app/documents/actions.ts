"use server";
import { redirect } from "next/navigation";
import { upsertCustomer } from "@/modules/customers/service";
import { copyDocument, saveDraft } from "@/modules/documents/service";
import type { DocumentSnapshot } from "@/modules/documents/types";
import { setLastUsedCompany } from "@/modules/settings/company-service";

export async function saveDraftAction(form:FormData){
  try{
    const payload=JSON.parse(String(form.get("payload"))) as Omit<DocumentSnapshot,"number"|"totals">;
    upsertCustomer(payload.buyer);
    const id=String(form.get("documentId")??"")||undefined;
    const saved=saveDraft(payload,id);
    if(payload.sourceCompanyId)setLastUsedCompany(payload.sourceCompanyId);
    return {ok:true as const,id:saved.id};
  }catch(error){
    return {ok:false as const,error:error instanceof Error?error.message:"保存失败，请稍后重试"};
  }
}
export async function copyDocumentAction(form:FormData){const saved=copyDocument(String(form.get("id")));redirect(`/documents/${saved.id}/edit`);}
