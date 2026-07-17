"use server";

import { revalidatePath } from "next/cache";
import { selectWorkspaceCompany as persistWorkspaceCompany } from "@/modules/settings/workspace-companies";
import { requirePermission } from "@/modules/auth/session";

export async function selectWorkspaceCompany(companyId: string) {
  await requirePermission("DOCUMENTS_EDIT");
  persistWorkspaceCompany(companyId);
  revalidatePath("/", "layout");
}
