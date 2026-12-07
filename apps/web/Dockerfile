FROM docker.io/library/node:26-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/core/package.json packages/core/
COPY packages/cache/package.json packages/cache/
COPY packages/weather/package.json packages/weather/
RUN npm ci --workspace=@zenith/web --include-workspace-root
COPY tsconfig.base.json ./
COPY packages/core packages/core
COPY packages/cache packages/cache
COPY packages/weather packages/weather
COPY apps/web apps/web
ARG VITE_SITE_URL
ARG VITE_LEGAL_PUBLISHER_NAME
ARG VITE_LEGAL_PUBLISHER_STATUS
ARG VITE_LEGAL_PUBLISHER_ADDRESS
ARG VITE_LEGAL_DIRECTOR
ARG VITE_LEGAL_CONTACT_EMAIL
ARG VITE_LEGAL_HOST_NAME
ARG VITE_LEGAL_HOST_ADDRESS
RUN npm run build --workspace=@zenith/web

FROM docker.io/nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime
COPY apps/web/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY apps/web/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
