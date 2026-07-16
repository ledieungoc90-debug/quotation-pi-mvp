# 产品目录与 AI 工作区本地验收

- 验收日期：2026-07-16
- 验收范围：本地开发环境；本记录不代表已部署或已完成线上验收
- 真实数据源：`C:\Users\yaoyi\Desktop\台尼\帽子(1).pdf`

## 本地验收证据

- 全量 E2E 在每次运行独有、非链接的 `tests/.tmp/<run-id>` 数据库与文件目录中执行；统一 containment validator 要求 DB 严格为该 root 下的 `app.db`、storage 严格为同 root 下的 `files`，runner/Playwright/seed 缺任一环境变量或跨 root 都立即失败。runner 校验默认 `data/app.db`、`app.db-wal`、`app.db-shm` 各自的存在状态、SHA-256、mtime 和大小在运行前后不变，并在安全路径检查后清理 sandbox。Playwright 禁止复用已有 3000 端口服务。
- 真实 PDF 在公司共享目录验收之前导入：识别 88 项，有效 88 项，需要确认 0 项；A-001/C-016 来自该次真实导入，不由 seed 覆盖。
- 目录边界已核对：A-001 `Baseball Cap A-001` 与 C-016 `Baseball Cap C-016` 均可搜索。
- 首页标题为“维万AI超级助手”，工作区标题为“创建新的 PI”，客户资料位于产品选择之前。
- 客户→产品完整旅程通过：填写 Buyer Ltd./London，搜索并选择 A-001，实时预览同步更新，可保存草稿并进入已保存单据。
- 维万与 Panvetor 均可搜索 A-001 和 C-016；产品目录为共享目录，不按公司复制。
- Panvetor 保持不完整预设：显示“公司资料待完善”，保存草稿可用，“生成正式 PI”禁用。
- 公司选择会持久化；刷新后恢复 last-used 公司。Panvetor 草稿已实际保存并从隔离数据库回读：buyer、A-001 和 `sourceCompanyId` 正确，且不会带入维万的 payment/bank source id；新建单据可搜索并复用刚保存的客户地址。

## 自动化质量门

- Vitest：27 个测试文件、75 项测试通过；包含 WAL-only canary、跨 root 拒绝及 seed 缺环境变量前置拒绝。
- ESLint：通过。
- TypeScript 类型检查：通过。
- Next.js 生产构建：通过。
- Playwright：以真实 `HAT_CATALOG_PDF` 执行 28 项全量浏览器测试，28/28 通过、0 skip；真实目录先导入用例耗时 14.3 秒，独立导入验收用例耗时 8.7 秒，均完成 88/88 校验。

## 尚未覆盖

- 本任务没有执行部署、线上健康检查、线上备份或生产数据核对。
- 本地自动化不替代人工打开导出 Excel/PDF 的排版验收。
