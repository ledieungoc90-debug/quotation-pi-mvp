"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type WorkspaceNavItem = { label: string; icon: string; href?: string; disabled?: boolean };

export const workspaceNavItems: readonly WorkspaceNavItem[] = [
  { label: "首页工作台", href: "/", icon: "▦" },
  { label: "单据管理", href: "/documents", icon: "▤" },
  { label: "产品目录", href: "/settings/products", icon: "◇" },
  { label: "客户资料", href: "/#customer", icon: "♙" },
  { label: "公司设置", href: "/settings/companies", icon: "□" },
  { label: "账号与权限", icon: "◉", href: undefined, disabled: true },
] as const;

export function WorkspaceNav() {
  const pathname = usePathname();
  return (
    <nav className="workspace-nav" aria-label="工作区导航">
      {workspaceNavItems.map((item) => {
        const active = item.href === "/" ? pathname === "/" : item.href?.includes("#") ? false : Boolean(item.href && pathname.startsWith(item.href));
        if (item.disabled) {
          return <span className="workspace-nav-item is-disabled" aria-disabled="true" key={item.label}><span aria-hidden="true">{item.icon}</span>{item.label}</span>;
        }
        return <Link className={`workspace-nav-item${active ? " is-active" : ""}`} href={item.href!} aria-current={active ? "page" : undefined} key={item.label}><span aria-hidden="true">{item.icon}</span>{item.label}</Link>;
      })}
    </nav>
  );
}
