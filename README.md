# 报价单与 PI 制作工具

公司内部使用的报价单和 Proforma Invoice 制作工具。支持产品/客户复用、自动金额计算、Excel/PDF 导出及不可覆盖的历史版本。

## 本地运行

```powershell
npm.cmd install
Copy-Item .env.example .env
# 将 .env 中 INTERNAL_DEPLOYMENT_ACKNOWLEDGED 改为 true
npm.cmd run dev
```

打开 `http://127.0.0.1:3000`。首次使用先进入“简易设置”，维护公司资料、产品、付款条款和银行账户。

## 验证

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:integration
npm.cmd run build
```

内部部署、备份和恢复见 [部署运行手册](docs/runbooks/internal-deployment.md)。MVP 无账号权限，禁止公开部署。
