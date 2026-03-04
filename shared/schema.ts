import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const albumsCache = pgTable("albums_cache", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  pageCount: integer("page_count").notNull(),
  lastChecked: timestamp("last_checked").defaultNow().notNull(),
});

export const insertAlbumCacheSchema = createInsertSchema(albumsCache).omit({
  id: true,
  lastChecked: true,
});

export type AlbumCache = typeof albumsCache.$inferSelect;
export type InsertAlbumCache = z.infer<typeof insertAlbumCacheSchema>;

export type AlbumResponse = {
  code: string;
  pages: string[];
  totalPages: number;
};
