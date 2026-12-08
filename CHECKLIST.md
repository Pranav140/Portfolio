# Final Launch Checklist — What You Must Replace

Everything below is a placeholder or environment value that must be swapped
before going fully live. Nothing here blocks local development — the app runs
in mock mode without any of them.

## 1. Demo videos

- [ ] **RepoLens screen recording** → drop as `/public/demos/repolens.webm`
      (or `.mp4`). The player auto-detects it via the `videoSrc` field in
      `src/content/projects.ts`. No code changes needed.
- [ ] **UMS screen recording** → `/public/demos/ums.webm`
- [ ] Poster frames (still images shown before video loads):
      `posterSrc` in `src/content/projects.ts` → `/public/demos/<id>-poster.jpg`
- [ ] Captions: `.vtt` files exist at `/public/demos/repolens.vtt` and
      `/public/demos/ums.vtt` — **replace the placeholder cues** with real ones
      describing what's on screen (they're synced to the synthesized demo,
      re-time them for real footage).

## 2. Links

- [ ] `NEXT_PUBLIC_SITE_URL` in `.env` / Vercel — set to the real domain
      (drives the sitemap and OG metadata).
- [ ] `metadataBase` in `src/app/layout.tsx` — currently
      `https://pranav140.github.io`; replace with the deployed domain.
- [ ] `NEXT_PUBLIC_API_URL` — point at the deployed backend (Render/Fly URL),
      not localhost, once deployed.
- [ ] Live demo URLs: `projects.ts` entries have a `live` field if a hosted
      demo exists (UMS on Render). Fill or remove per project.
- [ ] GitHub profile link (`github.com/Pranav140`) is real — verify the
      RepoLens/UMS repo URLs are correct: `github.com/Pranav140/REPOLENS`,
      `github.com/Pranav140/UMS`.

## 3. Environment keys

| Variable | Where | What it enables | Where to get it |
|---|---|---|---|
| `DATABASE_URL` | server | Contact-form storage (Prisma) | Render Postgres / local Postgres |
| `REDIS_URL` | server | Rate limiting (WS + contact) | Render Redis / local Redis |
| `GEMINI_API_KEY` | server | `ask` terminal command, `/api/chat` | https://aistudio.google.com/apikey |
| `NEXT_PUBLIC_API_URL` | frontend | Contact form → backend | your backend URL |
| `NEXT_PUBLIC_SITE_URL` | frontend | Sitemap, OG tags | your domain |

After setting `DATABASE_URL`, run once:
```
npx prisma migrate dev --name add_contact_message
```

## 4. Deployment

- [ ] Frontend → Vercel: import repo, root directory `/`, set the two
      `NEXT_PUBLIC_*` env vars. `vercel.json` handles the rest.
- [ ] Backend → Render (use `render.yaml` blueprint) or Fly.io (`fly.toml`).
      Both support WebSocket; health check hits `/health`.
- [ ] CORS: set `ORIGIN` on the backend to the Vercel domain.
- [ ] Run a production build locally once before deploying:
      `npm run build` (clear `NODE_ENV` if installs act up).

## 5. Content review

- [ ] Experience dates/numbers in `src/content/experience.ts` (currently
      written from the brief — verify 99.9%, 40%, 2000+ figures).
- [ ] About intro in `src/content/about.ts` — same numbers.
- [ ] The `git log` terminal command shows a fictional commit history of the
      portfolio itself — fine as flavour, or edit in
      `src/lib/terminal/commandRegistry.ts`.
