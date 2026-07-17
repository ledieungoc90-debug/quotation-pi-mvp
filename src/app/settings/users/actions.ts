"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/modules/auth/session";
import { normalizePermissions, type Role } from "@/modules/auth/permissions";
import { saveUser } from "@/modules/auth/service";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export async function userAction(form: FormData) {
  const actor = await requirePermission("USERS_MANAGE");
  const id = text(form,"id") || undefined;
  const role = (text(form,"role") === "ADMIN" ? "ADMIN" : "USER") as Role;
  if (id === actor.id && (role !== "ADMIN" || text(form,"active") === "false")) {
    throw new Error("不能取消自己的管理员权限或停用自己的账号");
  }
  await saveUser({
    id,
    name:text(form,"name"),
    email:text(form,"email"),
    password:text(form,"password") || undefined,
    role,
    permissions:normalizePermissions(form.getAll("permissions")),
    active:text(form,"active") !== "false",
  });
  revalidatePath("/settings/users");
}
