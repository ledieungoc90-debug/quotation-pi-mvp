"use server";
import { redirect } from "next/navigation";
import { upsertCustomer } from "@/modules/customers/service";
import { copyDocument, saveDraft } from "@/modules/documents/service";
import type { DocumentSnapshot } from "@/modules/documents/types";
import { setLastUsedCompany } from "@/modules/settings/company-service";
import { getSaveErrorMessage } from "@/modules/documents/save-error-message";
import { requirePermission } from "@/modules/auth/session";

export async function saveDraftAction(form:FormData){
  try{
    await requirePermission("DOCUMENTS_EDIT");
    const payload=JSON.parse(String(form.get("payload"))) as Omit<DocumentSnapshot,"number"|"totals">;
    upsertCustomer(payload.buyer);
    const id=String(form.get("documentId")??"")||undefined;
    const saved=saveDraft(payload,id);
    if(payload.sourceCompanyId)setLastUsedCompany(payload.sourceCompanyId);
    return {ok:true as const,id:saved.id};
  }catch(error){
    return {ok:false as const,error:getSaveErrorMessage(error)};
  }
}
export async function copyDocumentAction(form:FormData){await requirePermission("DOCUMENTS_EDIT");const saved=copyDocument(String(form.get("id")));redirect(`/documents/${saved.id}/edit`);}
