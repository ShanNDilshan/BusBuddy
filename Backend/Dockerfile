# ──────────────────────────────────────────
# Stage 1: Install production dependencies
# ──────────────────────────────────────────
FROM node:22-alpine AS deps

WORKDIR /app

# Copy only package files first for better Docker layer caching
COPY package.json package-lock.json* ./

# Install production dependencies only
RUN npm ci --omit=dev

# ──────────────────────────────────────────
# Stage 2: Production image
# ──────────────────────────────────────────
FROM node:22-alpine AS runner

WORKDIR /app

# Security: create a non-root user
RUN addgroup --system --gid 1001 appgroup \
 && adduser  --system --uid 1001 appuser

# Copy dependencies from stage 1
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY package.json ./
COPY src ./src

# Create logs directory owned by appuser
RUN mkdir -p logs && chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose the application port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Start the application
CMD ["node", "src/server.js"]
