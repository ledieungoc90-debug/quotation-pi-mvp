import Link from "next/link";
import { requireUser } from "@/modules/auth/session";

export default async function ForbiddenPage() {
  await requireUser();
  return <main className="login-page"><section className="panel"><h1>无权访问</h1><p>你的账号没有执行此操作的权限，请联系管理员调整账号权限。</p><Link className="button-link" href="/documents">返回单据管理</Link></section></main>;
}
