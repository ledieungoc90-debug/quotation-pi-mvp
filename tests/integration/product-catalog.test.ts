import { afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";

process.env.SQLITE_PATH = `./data/test-${randomUUID()}.db`;
const { sqlite } = await import("@/db/client");
const { listProducts, upsertCatalogProducts } = await import("@/modules/products/service");

afterAll(() => sqlite.close());

it("upserts a catalog product by normalized code", () => {
  upsertCatalogProducts([{ code: " a-001 ", nameEn: "Baseball Cap A-001", category: "Baseball Cap", unit: "PCS", imageKey: "products/a-001.jpg", source: "帽子(1).pdf" }]);
  upsertCatalogProducts([{ code: "A-001", nameEn: "Baseball Cap A-001", category: "Baseball Cap", unit: "PCS", imageKey: "products/a-001-v2.jpg", source: "帽子(1).pdf" }]);

  const matches = listProducts("A-001", true) as Array<Record<string, unknown>>;
  expect(matches).toHaveLength(1);
  expect(matches[0]).toMatchObject({
    code: "A-001",
    category: "Baseball Cap",
    source: "帽子(1).pdf",
    image_key: "products/a-001-v2.jpg",
  });
});
