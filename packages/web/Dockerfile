# Stage 1: Dependencies
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json ./
COPY packages/core/package.json ./packages/core/
COPY packages/web/package.json ./packages/web/
RUN npm install --workspaces

# Stage 2: Build
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/core/node_modules ./packages/core/node_modules
COPY --from=deps /app/packages/web/node_modules ./packages/web/node_modules

COPY package.json ./
COPY packages/core/ ./packages/core/
COPY packages/web/ ./packages/web/
COPY profiles/ ./profiles/
COPY brands/ ./brands/
COPY fonts/ ./fonts/

RUN npm run build -w @contentforge/core
RUN npm run build -w @contentforge/web

# Stage 3: Run
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/packages/web/.next/standalone ./
COPY --from=builder /app/packages/web/.next/static ./packages/web/.next/static
COPY --from=builder /app/packages/web/public ./packages/web/public
COPY --from=builder /app/profiles ./profiles
COPY --from=builder /app/brands ./brands
COPY --from=builder /app/fonts ./fonts

RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "packages/web/server.js"]
