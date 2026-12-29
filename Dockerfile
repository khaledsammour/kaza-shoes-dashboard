FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG PUBLIC_STOREFRONT_URL=http://localhost:3101
ENV PUBLIC_STOREFRONT_URL=$PUBLIC_STOREFRONT_URL
RUN API_URL=http://api:8000 pnpm build
FROM nginx:alpine
ENV API_URL=http://api:8000
ENV NGINX_ENVSUBST_FILTER=^API_URL$
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
