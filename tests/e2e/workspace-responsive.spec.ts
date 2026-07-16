import { expect, test } from "@playwright/test";

const widths = [375, 768, 1024, 1440] as const;

for (const width of widths) {
  test(`workspace has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    await expect(page.locator(".workspace-shell")).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
}

test("desktop keeps navigation visible and preview sticky", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await expect(page.locator(".workspace-sidebar")).toBeVisible();
  await expect(page.locator(".document-sheet")).toHaveCSS("position", "sticky");
});

test("mobile shows its header and places preview after the editor", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");

  await expect(page.locator(".workspace-sidebar")).toBeHidden();
  await expect(page.locator(".workspace-header")).toBeVisible();
  const editorBox = await page.locator(".editor-form").boundingBox();
  const previewBox = await page.locator(".document-sheet").boundingBox();
  expect(editorBox).not.toBeNull();
  expect(previewBox).not.toBeNull();
  expect(previewBox!.y).toBeGreaterThan(editorBox!.y);
  await expect(page.locator(".document-sheet")).toHaveCSS("position", "static");
});

test("workspace controls have touch targets and visible keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");

  const primaryAction = page.getByRole("button", { name: "保存草稿" });
  const companySelect = page.locator(".workspace-header").getByLabel("当前公司");
  const actionBox = await primaryAction.boundingBox();
  const selectBox = await companySelect.boundingBox();
  expect(actionBox?.height).toBeGreaterThanOrEqual(44);
  expect(selectBox?.height).toBeGreaterThanOrEqual(44);

  await primaryAction.focus();
  expect(
    await primaryAction.evaluate((element) => {
      const style = getComputedStyle(element);
      return style.outlineStyle !== "none" || style.boxShadow !== "none";
    }),
  ).toBe(true);
});

test("workspace honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const durations = await page.locator(".workspace-nav-item").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { animation: style.animationDuration, transition: style.transitionDuration };
  });
  const seconds = (value: string) => value.endsWith("ms") ? Number.parseFloat(value) / 1000 : Number.parseFloat(value);
  expect(seconds(durations.animation)).toBeLessThanOrEqual(0.00001);
  expect(seconds(durations.transition)).toBeLessThanOrEqual(0.00001);
});
