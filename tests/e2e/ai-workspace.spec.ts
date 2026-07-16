import { expect, test } from "@playwright/test";

async function selectSharedProduct(page: import("@playwright/test").Page, code: string) {
  await page.getByRole("button", { name:"从产品库选择" }).click();
  await page.getByPlaceholder("搜索产品代码或名称").fill(code);
  await page.getByRole("button", { name:new RegExp(`^${code} `) }).click();
  await expect(page.getByRole("row", { name:new RegExp(code) })).toBeVisible();
}

test("completes the customer-first AI workspace journey", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("维万AI超级助手");
  await expect(page.getByRole("heading", { name:"创建新的 PI" })).toBeVisible();

  const customer = page.getByRole("heading", { name:"1 客户资料" });
  expect(await customer.evaluate((node) => Boolean(node.compareDocumentPosition(document.querySelector("#product")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);

  await page.getByLabel("单据类型").selectOption("PI");
  await page.getByLabel("客户公司").fill("Buyer Ltd.");
  await page.getByLabel("地址", { exact:true }).fill("London");
  await selectSharedProduct(page, "A-001");
  await page.getByLabel("单价", { exact:true }).fill("12.50");
  await expect(page.getByRole("heading", { name:"PI 实时预览" })).toBeVisible();
  await expect(page.getByText("Buyer Ltd.", { exact:false })).toBeVisible();
  await expect(page.getByText("A-001", { exact:false })).toBeVisible();
  await page.getByRole("button", { name:"保存草稿" }).click();
  await expect(page).toHaveURL(/\/documents\/[a-f0-9-]+$/);
});

test("shares products, persists company choice, and binds source ids", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("单据类型").selectOption("PI");
  const switcher = page.locator('select[aria-label="当前公司"]:visible');
  await switcher.selectOption({ label:"维万" });
  await expect(switcher).toHaveValue(/.+/);
  const viwanId = await switcher.inputValue();
  await expect(page.getByLabel("开票/报价公司")).toHaveValue(viwanId);
  await selectSharedProduct(page, "C-016");

  await switcher.selectOption({ label:"Panvetor" });
  await expect(switcher).not.toHaveValue(viwanId);
  const panvetorId = await switcher.inputValue();
  await expect(page.getByLabel("开票/报价公司")).toHaveValue(panvetorId);
  await page.getByLabel("单据类型").selectOption("PI");
  await expect(page.getByText("公司资料待完善")).toBeVisible();
  await expect(page.getByRole("button", { name:"保存草稿" })).toBeEnabled();
  await expect(page.getByRole("button", { name:"生成正式 PI" })).toBeDisabled();
  await selectSharedProduct(page, "A-001");

  const payload = JSON.parse(await page.locator('input[name="payload"]').inputValue());
  expect(payload.sourceCompanyId).toBe(panvetorId);
  expect(payload.sourcePaymentId).toBeUndefined();
  expect(payload.sourceBankId).toBeUndefined();

  await page.reload();
  await expect(page.locator('select[aria-label="当前公司"]:visible')).toHaveValue(panvetorId);
  await expect(page.getByLabel("开票/报价公司")).toHaveValue(panvetorId);
});
