import { type AlbumCache, type InsertAlbumCache } from "@shared/schema";

export interface IStorage {
  getAlbumCache(code: string): Promise<AlbumCache | undefined>;
  setAlbumCache(cache: InsertAlbumCache): Promise<AlbumCache>;
}

export class MemStorage implements IStorage {
  private cache: Map<string, AlbumCache>;

  constructor() {
    this.cache = new Map();
  }

  async getAlbumCache(code: string): Promise<AlbumCache | undefined> {
    return this.cache.get(code);
  }

  async setAlbumCache(insertCache: InsertAlbumCache): Promise<AlbumCache> {
    const cache: AlbumCache = {
      ...insertCache,
      id: Math.floor(Math.random() * 1000000),
      lastChecked: new Date(),
    };
    this.cache.set(insertCache.code, cache);
    return cache;
  }
}

export const storage = new MemStorage();
