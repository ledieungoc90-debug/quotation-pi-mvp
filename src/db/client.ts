import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as schema from "./schema";

const filename = resolve(
  /* turbopackIgnore: true */ process.env.SQLITE_PATH ?? "./data/app.db",
);
mkdirSync(dirname(filename), { recursive: true });
export const sqlite = new Database(filename);
sqlite.pragma("journal_mode = WAL");
export const db = drizzle(sqlite, { schema });

export function migrate() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS company_settings (id TEXT PRIMARY KEY, company TEXT NOT NULL, address TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, logo_key TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, company TEXT NOT NULL, address TEXT NOT NULL, contact TEXT, email TEXT, phone TEXT, country TEXT, destination TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_zh TEXT, description TEXT, unit TEXT NOT NULL, image_key TEXT, reference_price_minor INTEGER, reference_currency TEXT, active INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS payment_terms (id TEXT PRIMARY KEY, label TEXT NOT NULL, body TEXT NOT NULL, active INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS bank_accounts (id TEXT PRIMARY KEY, label TEXT NOT NULL, account_name TEXT NOT NULL, account_number TEXT NOT NULL, swift TEXT NOT NULL, bank_name TEXT NOT NULL, bank_address TEXT, country TEXT, bank_code TEXT, branch_code TEXT, active INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings_defaults (id TEXT PRIMARY KEY, currency TEXT NOT NULL, trade_term TEXT NOT NULL, valid_days INTEGER NOT NULL, delivery TEXT, notes TEXT, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY, number TEXT NOT NULL UNIQUE, type TEXT NOT NULL, status TEXT NOT NULL, customer_id TEXT, buyer_company TEXT NOT NULL, currency TEXT NOT NULL, total_minor INTEGER NOT NULL, snapshot_json TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS document_versions (id TEXT PRIMARY KEY, document_id TEXT NOT NULL, version INTEGER NOT NULL, snapshot_json TEXT NOT NULL, excel_key TEXT NOT NULL, pdf_key TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(document_id, version));
  `);
}
