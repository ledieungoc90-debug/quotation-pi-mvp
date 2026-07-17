import { permissionValues } from "@/modules/auth/permissions";
import { listUsers } from "@/modules/auth/service";
import { requirePermission } from "@/modules/auth/session";
import { userAction } from "./actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

const labels = {
  DOCUMENTS_VIEW:"查看单据",
  DOCUMENTS_EDIT:"创建和编辑单据",
  DOCUMENTS_EXPORT:"正式导出",
  PRODUCTS_MANAGE:"管理产品",
  SETTINGS_MANAGE:"管理公司设置",
  USERS_MANAGE:"管理账号权限",
} as const;

function PermissionFields({ selected=[] }: { selected?: string[] }) {
  return <fieldset><legend>账号权限</legend>{permissionValues.map((permission)=><label className="checkbox" key={permission}><input type="checkbox" name="permissions" value={permission} defaultChecked={selected.includes(permission)}/>{labels[permission]}</label>)}</fieldset>;
}

export default async function UsersPage() {
  await requirePermission("USERS_MANAGE");
  const users = listUsers();
  return <main className="wide"><header><Link href="/">← 首页</Link><h1>账号与权限</h1></header>
    <section className="panel"><h2>新增账号</h2><form action={userAction} className="form-grid"><label>姓名<input name="name" required/></label><label>邮箱<input name="email" type="email" required/></label><label>初始密码<input name="password" type="password" minLength={12} required/></label><label>角色<select name="role"><option value="USER">普通账号</option><option value="ADMIN">管理员</option></select></label><PermissionFields/><button>创建账号</button></form></section>
    {users.map((user)=><section className="panel" key={user.id}><h2>{user.name} · {user.active?"启用":"停用"}</h2><form action={userAction} className="form-grid"><input type="hidden" name="id" value={user.id}/><label>姓名<input name="name" defaultValue={user.name} required/></label><label>邮箱<input name="email" type="email" defaultValue={user.email} required/></label><label>新密码（不修改请留空）<input name="password" type="password" minLength={12}/></label><label>角色<select name="role" defaultValue={user.role}><option value="USER">普通账号</option><option value="ADMIN">管理员</option></select></label><label>状态<select name="active" defaultValue={String(user.active)}><option value="true">启用</option><option value="false">停用</option></select></label><PermissionFields selected={user.permissions}/><button>保存账号</button></form></section>)}
  </main>;
}
