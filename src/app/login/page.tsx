import { redirect } from "next/navigation";
import { currentUser } from "@/modules/auth/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentUser()) redirect("/");
  return <main className="login-page"><section><h1>维万AI超级助手</h1><p>请使用公司账号登录</p><LoginForm/></section></main>;
}
