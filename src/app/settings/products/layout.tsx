import type { ReactNode } from "react";
import { requirePermission } from "@/modules/auth/session";

export default async function ProductsLayout({ children }: { children: ReactNode }) {
  await requirePermission("PRODUCTS_MANAGE");
  return children;
}
