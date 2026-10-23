# Production Dockerfile for Project EMPOWER (Mobile-First Doubt Resolution Portal)
FROM node:20-alpine AS base

# Install build dependencies for better-sqlite3 native compilation on alpine
RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Build Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Seed initial database
RUN node scripts/seed.js

EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

CMD ["npm", "start"]
