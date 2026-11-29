FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN SITE_BASE_PATH=/ SITE_URL=https://poetessa.invalid npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/site-url.sh /docker-entrypoint.d/40-site-url.sh
RUN chmod +x /docker-entrypoint.d/40-site-url.sh
EXPOSE 80
