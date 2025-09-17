# ---------- Build project stage ----------
FROM node:20-alpine AS build
WORKDIR /app


COPY package*.json ./

RUN npm ci


COPY . .

# ---------- Build nginx stage ----------
RUN npm run build

FROM nginx:1.27-alpine

RUN mkdir -p /var/www/app


COPY --from=build /app/dist/ /var/www/app/

COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

