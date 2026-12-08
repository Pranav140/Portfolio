# ── Mission Control backend (Express + ws + Prisma) ──────────────────────────
# Build from repo root:  docker build -f server/Dockerfile -t mission-control-api .

FROM node:20-alpine AS base
WORKDIR /app

# ── deps ─────────────────────────────────────────────────────────────────────
FROM base AS deps
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev || npm install --omit=dev

# ── runtime ───────────────────────────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=8080

# Root package.json fragments needed by Prisma client
COPY package.json ./
COPY prisma ./prisma
RUN npm install prisma @prisma/client --no-save 2>/dev/null || true

COPY --from=deps /app/server/node_modules ./server/node_modules
COPY server ./server

# Generate Prisma client (needs schema only)
RUN npx prisma generate --schema ./prisma/schema.prisma || echo "prisma generate skipped (no schema deps)"

EXPOSE 8080

# WebSocket + HTTP health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1

CMD ["node", "server/index.js"]
