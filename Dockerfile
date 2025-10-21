# ---------- Build stage ----------
FROM node:20-alpine AS build
WORKDIR /app

# 1) Install deps with better caching
COPY package*.json ./
# If you use pnpm/yarn, swap to the right command
RUN npm ci --no-audit --no-fund

# 2) Copy source and build
COPY . .
# Optional: pass build-time Vite envs
# ARG VITE_API_URL
# ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---------- Nginx serve stage ----------
FROM nginx:1.27-alpine

# (Optional) If some deps need glibc compatibility:
# RUN apk add --no-cache libc6-compat

# Clean default and add our config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx/nginx.conf /etc/nginx/conf.d/app.conf

# Copy built assets
RUN mkdir -p /var/www/app
COPY --from=build /app/dist/ /var/www/app/

EXPOSE 80

# (Optional) healthcheck—good for compose/k8s
HEALTHCHECK --interval=30s --timeout=3s \
    CMD wget -qO- http://127.0.0.1/ || exit 1

# Nginx image already has the correct CMD:
# CMD ["nginx", "-g", "daemon off;"]
