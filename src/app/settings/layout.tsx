import type { ReactNode } from "react";
import { requireUser } from "@/modules/auth/session";

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return children;
}
