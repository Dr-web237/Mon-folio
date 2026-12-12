# syntax=docker/dockerfile:1.7
# ---------------------------------------------------------------------------
# Hardened, multi-stage image for the static Astro portfolio.
#   Stage 1 (build):   Node.js — install deps reproducibly & build /dist
#   Stage 2 (runtime): nginx-unprivileged — non-root (UID 101), port 8080,
#                      no Node.js, no source code, no package manager cache.
#
#   docker build -t andre-portfolio .
#   docker run --rm -p 8080:8080 --read-only --tmpfs /tmp \
#     --cap-drop=ALL --security-opt no-new-privileges andre-portfolio
# ---------------------------------------------------------------------------

ARG NODE_VERSION=24-alpine
ARG NGINX_VERSION=1.31-alpine

# ---------- Stage 1: build ----------
FROM node:${NODE_VERSION} AS build
WORKDIR /app

ENV ASTRO_TELEMETRY_DISABLED=1 \
    NODE_ENV=development

# Install dependencies first to maximise layer caching.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund

COPY . .
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION} AS runtime

LABEL org.opencontainers.image.title="andre-devops-portfolio" \
      org.opencontainers.image.description="Static portfolio of Andre Gael Ekoumou Mvolo served by hardened, non-root Nginx"

# Replace the default config with the hardened one.
COPY --chown=root:root docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build --chown=root:root /app/dist /usr/share/nginx/html

# nginx-unprivileged already runs as UID 101; stated explicitly for scanners & reviewers.
USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
