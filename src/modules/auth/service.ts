import { hash, verify } from "@node-rs/argon2";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { migrate, sqlite } from "@/db/client";
import {
  normalizePermissions,
  permissionValues,
  type Permission,
  type Role,
} from "./permissions";

const SESSION_DAYS = 7;

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  permissions_json: string;
  active: number;
  created_at: string;
  updated_at: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
  active: boolean;
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function toUser(row: UserRow): AuthUser {
  let permissions: unknown = [];
  try {
    permissions = JSON.parse(row.permissions_json);
  } catch {}
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    permissions: normalizePermissions(permissions),
    active: Boolean(row.active),
  };
}

export function listUsers() {
  migrate();
  return (sqlite.prepare("SELECT * FROM users ORDER BY created_at").all() as UserRow[]).map(toUser);
}

export async function saveUser(input: {
  id?: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  permissions?: Permission[];
  active?: boolean;
}) {
  migrate();
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  if (!name) throw new Error("姓名不能为空");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("邮箱格式不正确");
  const permissions = normalizePermissions(input.permissions ?? []);
  const now = new Date().toISOString();
  if (input.id) {
    const existing = sqlite.prepare("SELECT * FROM users WHERE id=?").get(input.id) as UserRow | undefined;
    if (!existing) throw new Error("账号不存在");
    if (existing.role === "ADMIN" && existing.active && (input.role !== "ADMIN" || input.active === false)) {
      const otherAdmins = (sqlite.prepare("SELECT COUNT(*) count FROM users WHERE role='ADMIN' AND active=1 AND id<>?").get(input.id) as { count:number }).count;
      if (!otherAdmins) throw new Error("系统至少需要保留一个启用的管理员");
    }
    const passwordHash = input.password
      ? await hashPassword(input.password)
      : existing.password_hash;
    sqlite.prepare("UPDATE users SET name=?,email=?,password_hash=?,role=?,permissions_json=?,active=?,updated_at=? WHERE id=?")
      .run(name,email,passwordHash,input.role,JSON.stringify(permissions),input.active === false ? 0 : 1,now,input.id);
    if (input.active === false) sqlite.prepare("DELETE FROM sessions WHERE user_id=?").run(input.id);
    return input.id;
  }
  const passwordHash = await hashPassword(input.password ?? "");
  const id = randomUUID();
  sqlite.prepare("INSERT INTO users(id,name,email,password_hash,role,permissions_json,active,created_at,updated_at) VALUES(?,?,?,?,?,?,1,?,?)")
    .run(id,name,email,passwordHash,input.role,JSON.stringify(permissions),now,now);
  return id;
}

async function hashPassword(password: string) {
  if (password.length < 12) throw new Error("密码至少需要 12 个字符");
  return hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function authenticate(email: string, password: string) {
  migrate();
  const row = sqlite.prepare("SELECT * FROM users WHERE email=?").get(normalizeEmail(email)) as UserRow | undefined;
  if (!row || !row.active || !(await verify(row.password_hash, password))) return null;
  return toUser(row);
}

export function createSession(userId: string) {
  migrate();
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86400000);
  sqlite.prepare("DELETE FROM sessions WHERE expires_at<=?").run(now.toISOString());
  sqlite.prepare("INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)")
    .run(tokenHash(token),userId,expiresAt.toISOString(),now.toISOString());
  return { token, expiresAt };
}

export function getSessionUser(token: string | undefined) {
  migrate();
  if (!token) return null;
  const row = sqlite.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1`)
    .get(tokenHash(token),new Date().toISOString()) as UserRow | undefined;
  return row ? toUser(row) : null;
}

export function deleteSession(token: string | undefined) {
  migrate();
  if (token) sqlite.prepare("DELETE FROM sessions WHERE token_hash=?").run(tokenHash(token));
}

export async function ensureInitialAdmin(input: { name?: string; email?: string; password?: string }) {
  migrate();
  const count = (sqlite.prepare("SELECT COUNT(*) count FROM users").get() as { count: number }).count;
  if (count) return;
  if (!input.email || !input.password) {
    throw new Error("No users exist. Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD before startup.");
  }
  await saveUser({ name: input.name || "Administrator", email: input.email, password: input.password, role: "ADMIN", permissions: [...permissionValues] });
}
