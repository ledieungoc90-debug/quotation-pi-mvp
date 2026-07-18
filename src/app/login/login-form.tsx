"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return <form action={action} className="panel form-grid login-form">
    <label>邮箱<input name="email" type="email" autoComplete="username" required autoFocus/></label>
    <label>密码<input name="password" type="password" autoComplete="current-password" required/></label>
    {state.error ? <p className="error" role="alert">{state.error}</p> : null}
    <button disabled={pending}>{pending ? "登录中…" : "登录"}</button>
  </form>;
}
