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
npm install --legacy-peer-deps

# Run frontend dev server
npm run dev

# Run backend server (in another terminal)
npm run server:dev

# Run tests
npm test
```

Frontend: [http://localhost:3000](http://localhost:3000)  
Backend WebSocket: ws://localhost:8080

## Terminal Commands

The center terminal supports full command-line interaction with **command history** (Up/Down arrows), **Tab completion**, and a rich command set:

### Navigation & Projects
- `help` - Show all available commands
- `ls projects` - List all projects
- `open <project-id>` - Open project details and highlight in architecture map
  - Example: `open repolens`
  - Updates left pane to highlight project technologies

### Skills & Experience
- `skills` - Show all skills in simple list
- `skills --level` - Group skills by category (Languages, Frameworks, Data, Tools, Concepts)
- `experience` or `exp` - Show work experience with highlights
- `git log` - Show git-style activity log

### Profile & Contact
- `about` or `whoami` - About Pranav Garg with bio
- `contact` - Show contact information (email, GitHub, LinkedIn)
- `achievements` - Show achievements and leadership roles

### Utilities
- `clear` or `cls` - Clear the terminal
- `theme [dark|light]` - Toggle theme or show current theme
- `ask <question>` - Ask AI assistant a question
  - Example: `ask what is Redux?`
  - Requires backend with GEMINI_API_KEY set

### API & Backend
- `curl <endpoint>` - Make HTTP requests to backend with pretty-printed JSON
  - Example: `curl /api/projects`
  - Example: `curl http://localhost:8080/health`

### Easter Eggs
- `sudo hire-me` - Execute privileged hiring command with animated contact card

### Command Features
- **History**: Use Up/Down arrows to navigate command history (last 100 commands)
- **Tab Completion**: Press Tab to auto-complete commands or show suggestions
- **Aliases**: Many commands have shortcuts (e.g., `exp` for `experience`, `cls` for `clear`)
- **Smart Suggestions**: Typo? Get helpful "Did you mean...?" suggestions
- **State Integration**: Commands like `open` update the architecture map in real-time

## Boot Sequence

On first load, the terminal plays a boot sequence showing system initialization:
- Kernel modules loading
- WebSocket daemon starting
- Skills graph connecting
- Telemetry stream initializing

Followed by a confident, plain-tone intro about Pranav. **Skip anytime** with the button in the top-right corner.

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

## Testing

The terminal command parser includes comprehensive unit tests:

```bash
npm test              # Run all tests
npm test:watch        # Run tests in watch mode
```

**Current coverage**: 15 tests covering:
- Command parsing (simple, with args, with flags)
- History navigation
- Tab completion
- Typo detection and suggestions

## Project Structure

```
/src
  /app            — Next.js App Router pages
  /components     — UI components (TopBar, LeftPane, CenterPane, RightPane, Terminal, MobileView)
  /content        — Typed data files (projects, skills, experience, about, contact)
  /lib
    /terminal     — Terminal logic (parser, commandRegistry, bootSequence)
  /store          — Zustand global state
/server           — Express + WebSocket backend
/prisma           — Database schema
/public/demos     — Drop .mp4 files here
```

## Performance

- Target: Lighthouse 90+
- Respects `prefers-reduced-motion`
- Mobile gets a clean "simple view" (no 3-pane layout)
- Keyboard navigable, ARIA labels, WCAG-compliant contrast
- Terminal loads client-side only (dynamic import, no SSR)

## License

MIT
