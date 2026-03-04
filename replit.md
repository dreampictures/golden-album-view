# Dream Pictures Digital Flipbook Viewer

## Overview
A web-based digital flipbook viewer for "Dream Pictures Photography & Films." Clients access their photo albums using an exclusive code and view them in a realistic, interactive 3D flipbook interface.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, wouter, TanStack Query, react-pageflip, Shadcn UI, Lucide React
- **Backend:** Node.js, Express 5, TypeScript
- **Storage:** PostgreSQL (via Drizzle ORM) for album page counts
- **Hosting**: Fly.io (`fly.toml`)
- **CDN:** `https://cdn.thedreampictures.com` for image hosting

## Project Structure
- `client/` — React frontend (Vite dev server in development)
- `server/` — Express backend (serves API + static files)
  - `index.ts` — Entry point, sets up Express + Vite middleware
  - `routes.ts` — API routes (`GET /api/albums/:code`)
  - `storage.ts` — PostgreSQL album cache
  - `static.ts` — Static file serving for production
  - `vite.ts` — Vite dev server integration
- `shared/` — Shared TypeScript types and Zod schemas
- `script/` — Build scripts

## Key Features
- Interactive 3D page-flip animations via react-pageflip
- Sequential CDN image discovery with batch HEAD requests (5 at a time)
- Album page count caching in memory
- Fullscreen viewing mode
- Image protection (right-click disabled)
- Elegant soft gold and deep black aesthetic

## Running the App
- Development: `npm run dev` (tsx server/index.ts on port 5000)
- Production build: `npm run build`
- Production start: `npm run start`

## Security Notes
- API routes are served from the same Express server as the frontend
- No secrets or API keys required — CDN is publicly accessible
- Input validation via Zod on shared schemas
