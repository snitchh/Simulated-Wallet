import { pgTable, serial, text, boolean, numeric, integer, timestamp } from "drizzle-orm/pg-core";

export const testUsers = pgTable("test_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
  isAdmin: boolean("is_admin").notNull().default(false),
});

export const walletSettings = pgTable("wallet_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => testUsers.id),
  showPriceChanges: boolean("show_price_changes").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const assetHoldings = pgTable("asset_holdings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => testUsers.id),
  assetId: text("asset_id").notNull(),
  holdings: numeric("holdings", { precision: 18, scale: 8 }).notNull().default("0"),
  priceUsd: numeric("price_usd", { precision: 18, scale: 8 }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const simulatedTransactions = pgTable("simulated_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => testUsers.id),
  assetId: text("asset_id").notNull(),
  type: text("type").notNull(),
  amountCrypto: numeric("amount_crypto", { precision: 18, scale: 8 }).notNull(),
  amountUsd: numeric("amount_usd", { precision: 18, scale: 2 }).notNull(),
  txTimestamp: timestamp("tx_timestamp").notNull(),
  note: text("note").notNull().default(""),
  status: text("status").notNull().default("confirmed"),
});
