import { pgTable, serial, text, integer, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { categoriesTable } from "./categories";
import { usersTable } from "./users";

export const stockStatusEnum = pgEnum("stock_status", ["in_stock", "limited", "out_of_stock"]);
export const seasonEnum = pgEnum("season", ["all", "summer", "rainy", "winter"]);

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameHi: text("name_hi"),
  nameKn: text("name_kn"),
  nameTe: text("name_te"),
  nameMl: text("name_ml"),
  nameTa: text("name_ta"),
  description: text("description"),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  imageUrl: text("image_url").notNull(),
  currentPrice: numeric("current_price", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("kg"),
  stock: integer("stock").notNull().default(0),
  stockStatus: stockStatusEnum("stock_status").notNull().default("in_stock"),
  sellerId: integer("seller_id").references(() => usersTable.id),
  season: seasonEnum("season").notNull().default("all"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
