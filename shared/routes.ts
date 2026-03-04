import { z } from 'zod';
import { type AlbumResponse } from './schema';
export type { AlbumResponse };

export const errorSchemas = {
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  albums: {
    get: {
      method: 'GET' as const,
      path: '/api/albums/:code' as const,
      responses: {
        200: z.custom<AlbumResponse>(),
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
