# syntax=docker/dockerfile:1
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production || npm ci

COPY src ./src

ENV NODE_ENV=production
EXPOSE 4002

CMD ["node", "src/server.js"]
