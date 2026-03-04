import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

const CDN_BASE_URL = "https://cdn.thedreampictures.com";

// Helper to pad numbers to 3 digits (e.g., 1 -> "001")
function padPageNumber(num: number): string {
  return num.toString().padStart(3, '0');
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.albums.get.path, async (req, res) => {
    const code = req.params.code;

    try {
      // 1. Check cache
      const cached = await storage.getAlbumCache(code);
      if (cached) {
        const pages = Array.from({ length: cached.pageCount }, (_, i) => 
          `${CDN_BASE_URL}/${code}/${padPageNumber(i + 1)}.jpg`
        );
        return res.json({
          code,
          pages,
          totalPages: cached.pageCount
        });
      }

      // 2. Discover pages sequentially
      let pageCount = 0;
      let consecutiveFails = 0;
      const MAX_FAILS = 1; // Stop at first 404
      const MAX_PAGES = 200; // Hard limit for safety

      // Check first image to see if album exists at all
      const firstUrl = `${CDN_BASE_URL}/${code}/001.jpg`;
      const firstResponse = await fetch(firstUrl, { method: 'HEAD' });
      
      if (!firstResponse.ok) {
        return res.status(404).json({ message: "Your album is being prepared. Please contact Dream Pictures." });
      }

      pageCount = 1;

      // Discover remaining pages
      // Doing it in small batches or sequentially. We will do sequentially for simplicity and exactness.
      // But we can batch promises for speed: check 5 at a time.
      let currentCheck = 2;
      let foundEnd = false;

      while (!foundEnd && pageCount < MAX_PAGES) {
        const batchSize = 5;
        const promises = [];
        
        for (let i = 0; i < batchSize; i++) {
          const checkNum = currentCheck + i;
          if (checkNum > MAX_PAGES) break;
          const url = `${CDN_BASE_URL}/${code}/${padPageNumber(checkNum)}.jpg`;
          promises.push(
            fetch(url, { method: 'HEAD' })
              .then(r => ({ num: checkNum, ok: r.ok }))
              .catch(() => ({ num: checkNum, ok: false }))
          );
        }

        const results = await Promise.all(promises);
        
        for (const result of results) {
          if (result.ok) {
            pageCount = Math.max(pageCount, result.num);
          } else {
            foundEnd = true;
            break;
          }
        }
        
        currentCheck += batchSize;
      }

      // 3. Cache the result
      await storage.setAlbumCache({
        code,
        pageCount
      });

      const pages = Array.from({ length: pageCount }, (_, i) => 
        `${CDN_BASE_URL}/${code}/${padPageNumber(i + 1)}.jpg`
      );

      res.json({
        code,
        pages,
        totalPages: pageCount
      });

    } catch (error) {
      console.error("Album fetch error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
