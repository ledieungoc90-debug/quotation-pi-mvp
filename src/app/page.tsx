import Link from "next/link";

const entries = [
  { href: "/documents/new", title: "新建单据", detail: "制作报价单或 PI" },
  { href: "/documents", title: "历史记录", detail: "查找草稿与导出版本" },
  { href: "/settings", title: "简易设置", detail: "维护公司、产品与条款" },
];

export default function Home() {
  return (
    <main>
      <p className="eyebrow">INTERNAL MVP</p>
      <h1>报价单与 PI 制作工具</h1>
      <p className="intro">快速制作格式统一、金额准确的外贸单据。</p>
      <section className="cards" aria-label="主要功能">
        {entries.map((entry) => (
          <Link className="card" href={entry.href} key={entry.href}>
            <strong>{entry.title}</strong>
            <span>{entry.detail}</span>
          </Link>
        ))}
      </section>
      <p className="warning">MVP 无账号权限，仅限受控内网使用</p>
    </main>
  );
}
