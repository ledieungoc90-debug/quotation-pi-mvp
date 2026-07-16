"use server";
import { redirect } from "next/navigation";
import { upsertCustomer } from "@/modules/customers/service";
import { saveDraft } from "@/modules/documents/service";
import type { DocumentSnapshot } from "@/modules/documents/types";

export async function saveDraftAction(form:FormData){ const payload=JSON.parse(String(form.get("payload"))) as Omit<DocumentSnapshot,"number"|"totals">; upsertCustomer(payload.buyer); const saved=saveDraft(payload); redirect(`/documents/${saved.id}`); }
