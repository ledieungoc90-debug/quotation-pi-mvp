import { randomUUID } from "node:crypto";
import { migrate, sqlite } from "@/db/client";
import { productInput, type ProductInput } from "./schemas";

export function listProducts(query = "", includeInactive = false) {
  migrate();
  const term = `%${query.trim()}%`;
  return sqlite.prepare(`SELECT * FROM products WHERE (? = 1 OR active = 1) AND (code LIKE ? OR name_en LIKE ? OR COALESCE(name_zh,'') LIKE ?) ORDER BY code`).all(includeInactive ? 1 : 0, term, term, term);
}
export function getProduct(id:string){migrate();return sqlite.prepare("SELECT * FROM products WHERE id=?").get(id) as any;}
export function setProductActive(id:string,active:boolean){migrate();sqlite.prepare("UPDATE products SET active=?,updated_at=? WHERE id=?").run(active?1:0,new Date().toISOString(),id);}
export function saveProduct(input: ProductInput, id?: string) {
  migrate(); const value = productInput.parse(input); const now = new Date().toISOString(); const productId = id ?? randomUUID();
  sqlite.prepare(`INSERT INTO products (id,code,name_en,name_zh,description,unit,image_key,reference_price_minor,reference_currency,active,created_at,updated_at)
    VALUES (@id,@code,@nameEn,@nameZh,@description,@unit,@imageKey,@referencePriceMinor,@referenceCurrency,@active,@now,@now)
    ON CONFLICT(id) DO UPDATE SET code=@code,name_en=@nameEn,name_zh=@nameZh,description=@description,unit=@unit,image_key=@imageKey,reference_price_minor=@referencePriceMinor,reference_currency=@referenceCurrency,active=@active,updated_at=@now`).run({ id: productId, ...value, active: value.active ? 1 : 0, imageKey: value.imageKey ?? null, referencePriceMinor: value.referencePriceMinor ?? null, now });
  return productId;
}
