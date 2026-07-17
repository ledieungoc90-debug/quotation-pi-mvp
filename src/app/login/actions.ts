"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate, createSession, deleteSession } from "@/modules/auth/service";
import { sessionCookieName } from "@/modules/auth/session";

export type LoginState = { error?: string };

export async function loginAction(_: LoginState, form: FormData): Promise<LoginState> {
  const user = await authenticate(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!user) return { error: "邮箱或密码不正确" };
  const session = createSession(user.id);
  (await cookies()).set(sessionCookieName, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: session.expiresAt,
  });
  redirect("/");
}

export async function logoutAction() {
  const store = await cookies();
  deleteSession(store.get(sessionCookieName)?.value);
  store.delete(sessionCookieName);
  redirect("/login");
}
