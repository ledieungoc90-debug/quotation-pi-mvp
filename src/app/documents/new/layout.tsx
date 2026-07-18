import type { ReactNode } from "react";
import { requirePermission } from "@/modules/auth/session";

export default async function NewDocumentLayout({ children }: { children: ReactNode }) {
  await requirePermission("DOCUMENTS_EDIT");
  return children;
}
