FROM node:24-alpine AS builder
WORKDIR /app

COPY  package*.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY src ./src
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY  --from=builder /app/package*.json ./
COPY  --from=builder /app/node_modules ./node_modules
COPY  --from=builder /app/dist ./dist
COPY  --from=builder /app/prisma ./prisma
COPY  --from=builder /app/prisma.config.ts ./

RUN mkdir -p /app/uploads && chown -R node:node /app
USER node

EXPOSE 5000
CMD ["node", "dist/main.js"]