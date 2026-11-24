# ==============================================================================
# VAYUNEX AI — Production Dockerfile for Backend Engine (Render / Cloud Run)
# Multi-stage security-hardened container for FastAPI Environmental Intelligence
# ==============================================================================

# Build Stage
FROM python:3.12-slim AS builder

WORKDIR /build

# Install build dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Final Runtime Stage
FROM python:3.12-slim AS runner

WORKDIR /app

# Create non-root system user for container security
RUN groupadd -r appgroup && useradd -r -g appgroup -s /bin/false appuser

# Copy installed Python packages from builder
COPY --from=builder /root/.local /home/appuser/.local

# Copy application source code
COPY app/ /app/app/

# Environment variables
ENV PATH=/home/appuser/.local/bin:$PATH \
    PYTHONPATH=/app:$PYTHONPATH \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    ENVIRONMENT=production \
    PORT=8000 \
    HOST=0.0.0.0

# Set ownership to non-root user
RUN chown -R appuser:appgroup /app /home/appuser

USER appuser

EXPOSE 8000

# Health check (verifies /healthz endpoint respecting dynamic PORT)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import os, urllib.request; port = os.environ.get('PORT', '8000'); urllib.request.urlopen(f'http://localhost:{port}/healthz').read()" || exit 1

# Production entrypoint supporting dynamic Render $PORT assignment
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1 --proxy-headers --forwarded-allow-ips='*'"]
