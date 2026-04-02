# ─── Stage 1: Build ───────────────────────────────────────────
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/ui/package.json packages/ui/
COPY apps/frontend/package.json apps/frontend/

RUN pnpm install --frozen-lockfile

COPY packages/shared-types/ packages/shared-types/
COPY packages/ui/ packages/ui/
COPY apps/frontend/ apps/frontend/

RUN pnpm turbo run build --filter=@hospital-insitez/frontend

# ─── Stage 2: Serve with Nginx ───────────────────────────────
FROM nginx:1.27-alpine AS runner

COPY --from=builder /app/apps/frontend/dist /usr/share/nginx/html

COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
