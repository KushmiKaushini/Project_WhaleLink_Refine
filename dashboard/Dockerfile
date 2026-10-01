# ──────────────────────────────────────────────────────────────────────────────
# Stage 1 — Builder
#   Uses Node 20 LTS to install dependencies and compile the Vite + TypeScript
#   bundle. The resulting /app/dist directory is handed to the Nginx stage.
# ──────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests first so Docker layer caching kicks in.
COPY package.json package-lock.json ./

# Install all dependencies (including devDependencies needed by the build).
RUN npm ci

# Copy the rest of the source tree.
COPY . .

# Build: tsc type-check then Vite production bundle → /app/dist
RUN npm run build

# ──────────────────────────────────────────────────────────────────────────────
# Stage 2 — Runtime (Nginx)
#   Serves the pre-built static assets with gzip compression.
#   All unknown paths are rewritten to index.html for React Router.
# ──────────────────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Remove the default Nginx welcome page.
RUN rm -rf /usr/share/nginx/html/*

# Copy compiled assets from the builder stage.
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom Nginx configuration:
#   - Serve on port 80
#   - Enable gzip for JS/CSS/JSON/SVG
#   - SPA fallback: route all requests to index.html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Nginx runs in the foreground so Docker can track the PID.
CMD ["nginx", "-g", "daemon off;"]
