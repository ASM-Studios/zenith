FROM docker.io/library/node:26-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS base
WORKDIR /app

FROM base AS manifests
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY packages/core/package.json packages/core/
COPY packages/cache/package.json packages/cache/
COPY packages/weather/package.json packages/weather/

FROM manifests AS build
RUN npm ci
COPY tsconfig.base.json ./
COPY packages/core packages/core
COPY packages/cache packages/cache
COPY packages/weather packages/weather
COPY apps/api apps/api
RUN npm run build --workspace=@zenith/api

FROM manifests AS deps
ENV NODE_ENV=production
RUN node -e "for (const f of ['package.json','apps/api/package.json','packages/core/package.json','packages/cache/package.json','packages/weather/package.json']) { const p = JSON.parse(fs.readFileSync(f)); delete p.devDependencies; fs.writeFileSync(f, JSON.stringify(p)); }" \
 && npm install --omit=dev --workspace=@zenith/api \
 && npm cache clean --force

FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:205ca5a5517c7c6177471aa27774daa918e87e291796688877eded3b01e3f8b6 AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app ./
COPY --from=build /app/packages/core/dist packages/core/dist
COPY --from=build /app/packages/cache/dist packages/cache/dist
COPY --from=build /app/packages/weather/dist packages/weather/dist
COPY --from=build /app/apps/api/dist apps/api/dist
COPY apps/api/drizzle apps/api/drizzle
COPY data/light-pollution data/light-pollution
CMD ["apps/api/dist/server.js"]
