import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const schemesTable = pgTable("schemes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameHi: text("name_hi"),
  nameKn: text("name_kn"),
  description: text("description").notNull(),
  descriptionHi: text("description_hi"),
  descriptionKn: text("description_kn"),
  eligibility: text("eligibility").notNull(),
  benefits: text("benefits").notNull(),
  helplineNumber: text("helpline_number").notNull(),
  website: text("website"),
  applyLink: text("apply_link"),
  documentRequired: text("document_required").notNull(),
  ministry: text("ministry").notNull(),
  launchYear: integer("launch_year"),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSchemeSchema = createInsertSchema(schemesTable).omit({ id: true, createdAt: true });
export type InsertScheme = z.infer<typeof insertSchemeSchema>;
export type Scheme = typeof schemesTable.$inferSelect;
