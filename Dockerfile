# syntax=docker/dockerfile:1

# ---- deps -------------------------------------------------------------------
# Separate stage so a source-only change does not reinstall dependencies.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- builder ----------------------------------------------------------------
FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# The Prisma client is gitignored and generated from the schema, so it has to be
# produced inside the image rather than copied in.
RUN npx prisma generate

# Scoped to this single RUN rather than ARG/ENV, so no placeholder credential
# is ever recorded in an image layer. Every page that touches the database is
# force-dynamic, so the build never actually connects - these exist only to
# satisfy module-level environment checks at import time.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    AUTH_SECRET="build-time-placeholder" \
    TAX_RATE_BPS="0" \
    npm run build

# ---- runner -----------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Never run the server as root.
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# `standalone` already contains the traced subset of node_modules; static and
# public are not traced and must be copied alongside it.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Carried so `prisma migrate deploy` can be run as a release step.
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

USER nextjs
EXPOSE 3000

# HOSTNAME=0.0.0.0 matters: binding to localhost makes the container
# unreachable from outside, which is the classic first-deploy failure.
CMD ["node", "server.js"]
