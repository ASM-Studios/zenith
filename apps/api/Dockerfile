FROM docker.io/library/node:26-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818 AS base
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

FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe AS runtime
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
