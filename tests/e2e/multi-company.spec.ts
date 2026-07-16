import { expect, test } from "@playwright/test";

test("creates a company with isolated payment and bank presets", async ({page}) => {
  await page.goto("/settings/companies");
  await page.getByLabel("内部名称").fill("E2E Alpha");
  await page.getByLabel("公司抬头").fill("E2E Alpha Trading Ltd.");
  await page.getByLabel("公司地址").fill("Guangzhou");
  await page.getByLabel("联系电话").fill("+86 20 1000");
  await page.getByRole("button",{name:"新增公司"}).click();
  await expect(page.getByRole("heading",{name:"E2E Alpha"})).toBeVisible();
  await page.getByLabel("付款名称").fill("Alpha T/T");
  await page.getByLabel("付款英文说明").fill("T/T 30% deposit");
  await page.getByRole("button",{name:"添加付款条款"}).click();
  await expect(page.getByRole("listitem").filter({hasText:"Alpha T/T"})).toBeVisible();
  await page.getByLabel("银行内部名称").fill("Alpha USD");
  await page.getByLabel("账户名称").fill("E2E Alpha Trading Ltd.");
  await page.getByLabel("账号").fill("A-001");
  await page.getByLabel("SWIFT/BIC").fill("ALPHCN");
  await page.getByLabel("银行名称").fill("Alpha Bank");
  await page.getByRole("button",{name:"添加银行账户"}).click();
  await expect(page.getByRole("listitem").filter({hasText:"Alpha USD"})).toBeVisible();
});
