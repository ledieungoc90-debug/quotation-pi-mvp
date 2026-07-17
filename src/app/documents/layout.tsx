import type { ReactNode } from "react";
import { requirePermission } from "@/modules/auth/session";

export default async function DocumentsLayout({ children }: { children: ReactNode }) {
  await requirePermission("DOCUMENTS_VIEW");
  return children;
}
