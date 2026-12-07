# Deployment Guide

## Current Build Issue

The app works perfectly in development (`npm run dev`), but the production build fails due to `@react-three/drei`'s `<Html>` component trying to render during static page generation for error pages (404/500).

**Two solutions:**

### Option 1: Deploy with Vercel (Recommended)
Vercel handles Next.js apps natively and skips problematic prerenders. Push to GitHub and connect to Vercel.

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

Then: https://vercel.com/new

### Option 2: Fix the Build Locally
Remove Three.js from LeftPane if you don't need 3D visualizations, or switch to a pure 2D React Flow visualization:

**src/components/LeftPane.tsx**
- Remove `@react-three/fiber` and `@react-three/drei`
- Keep only `@xyflow/react` for the 2D skills architecture map
- Remove Three.js from package.json

Then:
```bash
npm run build
npm run start
```

## Environment Variables

For **real mode** (Postgres, Redis, Gemini), create `.env`:

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/missioncontrol"
REDIS_URL="redis://localhost:6379"
GEMINI_API_KEY="your-key-here"
PORT=8080
```

Then run Prisma migrations:

```bash
npx prisma migrate dev --name init
```

Without these, the backend runs in **mock mode** (simulated telemetry).

## Backend Deployment

The backend (`/server`) needs to be deployed separately (Render, Railway, Fly.io):

1. Set environment variables on the platform
2. Deploy the server folder
3. Update the WebSocket URL in `src/components/RightPane.tsx` to point to your deployed backend

## Real Demo Videos

Drop `.mp4` files in `/public/demos`, then update `/src/content/projects.ts`:

```ts
{
  id: "repolens",
  videoSrc: "/demos/repolens.mp4", // Uncomment this
  // ...
}
```

## Performance Checklist

- [ ] Run Lighthouse audit (target: 90+)
- [ ] Test keyboard navigation
- [ ] Test on mobile (< 768px triggers MobileView)
- [ ] Verify `prefers-reduced-motion` works
- [ ] Check WCAG contrast with browser tools

## Switching to Production Telemetry

When UMS/RepoLens have live Render deployments, replace the mock scenario files in `/server` with real OpenTelemetry exports or logs, keeping the same WebSocket protocol.
