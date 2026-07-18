import type { ReactNode } from "react";
import { requirePermission } from "@/modules/auth/session";

export default async function CompaniesLayout({ children }: { children: ReactNode }) {
  await requirePermission("SETTINGS_MANAGE");
  return children;
}
