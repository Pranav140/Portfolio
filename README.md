# Mission Control

**A developer portfolio for Pranav Garg**, built as a browser-based workspace with three interactive panes:

- **LEFT**: Interactive architecture map (React Flow) showing technologies. Select a project to highlight the nodes it uses.
- **CENTER**: Terminal navigation (xterm.js) + demo viewer playing synthesized sessions or real screen recordings.
- **RIGHT**: Live backend panel streaming simulated telemetry based on real project architectures (HTTP requests, DB queries, cache hits, queue jobs) over WebSocket.

## Stack

**Frontend**: Next.js 15 App Router, TypeScript (strict), Tailwind v4, Framer Motion, GSAP, React Three Fiber, @xyflow/react, xterm.js, Zustand

**Backend**: Node.js + Express + ws, Prisma + PostgreSQL, Redis (Upstash), Gemini API

## Getting Started

```bash
# Install dependencies
npm install

# Run frontend dev server
npm run dev

# Run backend server (in another terminal)
npm run server:dev
```

Frontend: [http://localhost:3000](http://localhost:3000)  
Backend WebSocket: ws://localhost:8080

## Environment Variables

Create `.env` in the root:

```env
# Optional: Postgres, Redis, Gemini
DATABASE_URL="postgresql://user:pass@localhost:5432/missioncontrol"
REDIS_URL="redis://localhost:6379"
GEMINI_API_KEY="your-key-here"
```

**Mock mode**: When env vars are missing, the backend generates realistic synthetic events over the same WebSocket protocol. The right pane shows a "simulated telemetry" label.

## Demo Videos

Projects have a synthesized demo player by default. To use real screen recordings, drop `.mp4` files in `/public/demos` and set the `videoSrc` field in `/content/projects.ts`:

```ts
{
  id: "repolens",
  videoSrc: "/demos/repolens.mp4",
  // ...
}
```

## Telemetry

Events in the right pane are **simulated telemetry based on the real architecture** of RepoLens and UMS, not live production traffic. The only genuinely live numbers are the portfolio backend's own uptime and request count.

## Performance

- Target: Lighthouse 90+
- Respects `prefers-reduced-motion`
- Mobile gets a clean "simple view" (no 3-pane layout)
- Keyboard navigable, ARIA labels, WCAG-compliant contrast

## License

MIT
