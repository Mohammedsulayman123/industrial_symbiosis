# Multi-stage build for Go backend with embedded frontend

# Stage 1: Build frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app
COPY frontend/package*.json ./frontend/
WORKDIR /app/frontend
RUN npm ci
COPY frontend/ .
RUN npm run build

# Stage 2: Build Go backend
FROM golang:1.25-alpine AS backend-builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .

# Copy frontend build artifacts into backend
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Build the Go binary
RUN CGO_ENABLED=0 GOOS=linux go build -o industrial-symbiosis .

# Stage 3: Runtime image
FROM alpine:latest
RUN apk --no-cache add ca-certificates tzdata

WORKDIR /app

# Copy the built binary from builder
COPY --from=backend-builder /app/industrial-symbiosis .

# Create uploads directory
RUN mkdir -p ./uploads

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/health || exit 1

# Run the binary
CMD ["./industrial-symbiosis"]
