import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  version: integer("version").notNull(),
  data: text("data").notNull(),
});
