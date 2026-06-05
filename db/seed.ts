import { getDb } from "../api/queries/connection";
import {
  systemSettings,
  marketPairs,
  users,
  wallets,
} from "./schema";

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // Seed system settings (branding)
  const settings = [
    { key: "site_name", value: "W-FX", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "logo_url", value: "/logo.svg", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "favicon_url", value: "/favicon.ico", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "primary_color", value: "#2563eb", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "secondary_color", value: "#0f172a", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "contact_email", value: "support@w-fx.com", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "support_phone", value: "+1-800-WFX-TRADE", type: "string" as const, group: "branding" as const, isPublic: true },
    { key: "maintenance_mode", value: "false", type: "boolean" as const, group: "security" as const, isPublic: false },
    { key: "default_currency", value: "USD", type: "string" as const, group: "trading" as const, isPublic: true },
    { key: "min_deposit", value: "10", type: "number" as const, group: "payment" as const, isPublic: true },
    { key: "max_leverage", value: "500", type: "number" as const, group: "trading" as const, isPublic: true },
  ];

  for (const setting of settings) {
    await db
      .insert(systemSettings)
      .values(setting)
      .onDuplicateKeyUpdate({
        set: { value: setting.value, updatedAt: new Date() },
      });
  }
  console.log("Settings seeded.");

  // Seed market pairs
  const pairs = [
    { symbol: "EUR/USD", baseCurrency: "EUR", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00010" },
    { symbol: "GBP/USD", baseCurrency: "GBP", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00015" },
    { symbol: "USD/JPY", baseCurrency: "USD", quoteCurrency: "JPY", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.01", spread: "0.01000" },
    { symbol: "AUD/USD", baseCurrency: "AUD", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00012" },
    { symbol: "USD/CHF", baseCurrency: "USD", quoteCurrency: "CHF", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00014" },
    { symbol: "GBP/JPY", baseCurrency: "GBP", quoteCurrency: "JPY", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.01", spread: "0.01800" },
    { symbol: "EUR/GBP", baseCurrency: "EUR", quoteCurrency: "GBP", type: "forex" as const, minLotSize: "0.01", maxLotSize: "100", pipValue: "0.0001", spread: "0.00009" },
    { symbol: "XAU/USD", baseCurrency: "XAU", quoteCurrency: "USD", type: "forex" as const, minLotSize: "0.01", maxLotSize: "50", pipValue: "0.01", spread: "0.15000" },
    { symbol: "BTC/USD", baseCurrency: "BTC", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.001", maxLotSize: "10", pipValue: "0.01", spread: "1.50000" },
    { symbol: "ETH/USD", baseCurrency: "ETH", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.01", maxLotSize: "50", pipValue: "0.01", spread: "0.80000" },
    { symbol: "SOL/USD", baseCurrency: "SOL", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "0.1", maxLotSize: "500", pipValue: "0.01", spread: "0.05000" },
    { symbol: "XRP/USD", baseCurrency: "XRP", quoteCurrency: "USD", type: "crypto" as const, minLotSize: "1", maxLotSize: "10000", pipValue: "0.0001", spread: "0.00100" },
  ];

  for (const pair of pairs) {
    await db
      .insert(marketPairs)
      .values(pair)
      .onDuplicateKeyUpdate({
        set: { updatedAt: new Date() },
      });
  }
  console.log("Market pairs seeded.");

  console.log("Seed complete!");
}

seed().catch(console.error);
