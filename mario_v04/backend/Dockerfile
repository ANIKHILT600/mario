# ============================================================
# backend/Dockerfile
# Multi-stage builds are a massive DevSecOps best practice. 
# They drastically reduce image size and attack surface by removing
# all build tools (like compilers) from the final production container.
# ============================================================

# ── Stage 1: builder ─────────────────────────────────────────
# We use this temporary "builder" stage solely to download/compile Python packages.
FROM python:3.12-slim AS builder
WORKDIR /app

# Load our dependency list first to cache this layer in Docker
COPY requirements.txt .

# Install dependencies directly into the system packages.
# We use --no-cache-dir so pip immediately deletes the installer files after extracting them, 
# keeping your final Docker Image lean, fast to pull, and cheap to store in registries.
RUN pip install --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# ── Stage 2: runtime ─────────────────────────────────────────
# This is the final pristine image that will actually be deployed to Production.
FROM python:3.12-slim AS runtime
WORKDIR /app

# We surgically pluck ONLY the compiled site-packages and Uvicorn binaries 
# from the 'builder' stage, leaving all the bloated build tools behind!
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# Now we copy in our actual Python application code (main.py, models, etc.)
COPY . .

# DevSecOps Requirement: Creating a non-root User
# By default, Docker runs code as "root". If a hacker breaches the container, 
# they get root access. We create an isolated 'appuser' heavily restricting their privileges.
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

# Documenting that exactly port 8000 must be opened to outside traffic
EXPOSE 8000

# Docker Healthcheck: Prevents deploying broken containers. 
# If the app freezes, this script fails, and Docker/Kubernetes knows to automatically 
# reboot the container to self-heal.
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"

# CMD is the permanent process keeping the container alive.
# `--host 0.0.0.0`: Forces the API to listen to the Docker Bridge network (Not just localhost).
# `--workers 2`: Spawns multiple identical Python processes to handle many players at perfectly the same time.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
