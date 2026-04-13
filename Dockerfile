# syntax=docker/dockerfile:1.7

# ---------- Build stage ----------
FROM oven/bun:1.3-alpine AS builder
WORKDIR /src

# Install deps first so they cache on any non-lockfile change
COPY app/package.json app/bun.lock ./
RUN bun install --frozen-lockfile

# Copy the rest of the source and produce a production bundle
COPY app/ ./
RUN bun run build

# ---------- Runtime stage ----------
FROM nginx:1.27-alpine AS runner

# SPA-aware nginx config (history-mode fallback to index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Ship only the built assets — no node_modules, no source, no tests
COPY --from=builder /src/dist /usr/share/nginx/html

EXPOSE 80

# Simple health check so `docker ps` reports (healthy)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
