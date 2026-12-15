# Ticket 2 — Deploy to Vercel

**Depends on:** Ticket 1 only
**PRD:** §7 security

## What to do
Put the app live as soon as ticket 1 works, so every later push to `main` redeploys automatically.

## Scope
- Push the repo to GitHub (public, no `.env*` files).
- Import the repo in Vercel (framework preset: Next.js, default build settings).
- Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as Vercel environment variables.
- Deploy.

## Done when
- `npm run build` passes locally before deploying.
- The live URL loads, and creating a deck there saves it (visible after reload).
- The GitHub repo contains no `.env*` file and no key.
