# ─── Stage 1: Build ───────────────────────────────────────────
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY packages/database/package.json packages/database/
COPY packages/shared-types/package.json packages/shared-types/
COPY apps/backend/package.json apps/backend/

RUN pnpm install --frozen-lockfile

COPY packages/database/ packages/database/
COPY packages/shared-types/ packages/shared-types/
COPY apps/backend/ apps/backend/

RUN pnpm --filter @hospital-insitez/database generate
RUN pnpm turbo run build --filter=@hospital-insitez/backend

# ─── Stage 2: Production ─────────────────────────────────────
FROM node:20-alpine AS runner

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/apps/backend/dist ./dist
COPY --from=builder /app/apps/backend/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/database/src/generated ./node_modules/@prisma/client

EXPOSE 3000

CMD ["node", "dist/main.js"]
