# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Optional build-time settings (VITE_* are baked into the bundle, never put secrets here)
ARG VITE_API_URL=/api/v1
ARG VITE_JAWG_TOKEN=
ENV VITE_API_URL=$VITE_API_URL VITE_JAWG_TOKEN=$VITE_JAWG_TOKEN
RUN npm run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
