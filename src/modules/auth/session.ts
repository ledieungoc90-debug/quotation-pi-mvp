import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "./service";
import { hasPermission, type Permission } from "./permissions";
import { sessionCookieName } from "./constants";

export { sessionCookieName };

export async function currentUser() {
  const token = (await cookies()).get(sessionCookieName)?.value;
  return getSessionUser(token);
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!hasPermission(user, permission)) redirect("/forbidden");
  return user;
}
