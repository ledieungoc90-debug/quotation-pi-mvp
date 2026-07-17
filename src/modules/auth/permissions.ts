export const permissionValues = [
  "DOCUMENTS_VIEW",
  "DOCUMENTS_EDIT",
  "DOCUMENTS_EXPORT",
  "PRODUCTS_MANAGE",
  "SETTINGS_MANAGE",
  "USERS_MANAGE",
] as const;

export type Permission = (typeof permissionValues)[number];
export type Role = "ADMIN" | "USER";

export function normalizePermissions(value: unknown): Permission[] {
  if (!Array.isArray(value)) return [];
  return permissionValues.filter((permission) => value.includes(permission));
}

export function hasPermission(
  actor: { role: Role; permissions: Permission[] },
  permission: Permission,
) {
  if (actor.role === "ADMIN" || actor.permissions.includes(permission)) return true;
  if (permission === "DOCUMENTS_VIEW") {
    return actor.permissions.includes("DOCUMENTS_EDIT") || actor.permissions.includes("DOCUMENTS_EXPORT");
  }
  return false;
}
