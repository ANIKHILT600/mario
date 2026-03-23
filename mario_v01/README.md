# MARIO_V01 -- Containerize the App

In this version, we will be containerize the app using docker and test it locally first.

## 1: Containerizing the database (mangoDB)
Create the MongoDB Dockerfile. Create a new folder named database in your project root, and inside it, create a Dockerfile :

Create database/Dockerfile

```
# database/Dockerfile
# Use the official MongoDB 7.0 image as our base
FROM mongo:7.0

# Expose the default MongoDB port natively
EXPOSE 27017

# The base image already contains the CMD ["mongod"] to start the database
```
Note: Treat mario_v01/database/* as the physical database server blueprint (Infrastructure), and mario_v01/backend/database/* as the Python logic that logs into that server.

## Step 2: Containerizing the Backend (FastAPI)
The backend needs a lightweight Python image to install dependencies and run the Uvicorn server. Prepare the Docker file:

Note: We should use multistage Dockerfile to optimize the image and container size.

### 2-A: Normal Dockerfile

First Create backend/Dockerfile and observe container size

```
# backend/Dockerfile (Normal build for the FastAPI backend)
FROM python:3.11-slim
WORKDIR /app

# copy and install requirements.txt
COPY requirements.txt .

# Install dependencies
RUN pip install -r requirements.txt

# copy app code to current /app directory in container
COPY . .

# expose the backend api port
EXPOSE 8000

# start the backend (FastAPI engine)
# CMD defines the primary, permanent runtime process that keeps the container alive.
# 'main:app' loads the 'app' FastAPI object from 'main.py'.
# '--host 0.0.0.0' is critical for Docker networking: it forces Uvicorn to listen to external traffic 
# from the Docker bridge (like Nginx) instead of just internal loopback traffic.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```


### 2-B: Multi-Stage Dockerfile

Multi-stage builds are a massive DevSecOps best practice. They reduce image size and attack surface by removing all build tools (like compilers) from the final production container.

Now Create backend/Dockerfile and observe container size. We are using Multi-stage Dockerfile in our project.

```
# backend/Dockerfile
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
```

* You can try creating docker containers (2-A & 2-B) and observe the container size, and compare it , you will see the size got optimized in multi-stage image container.

to be add ...

## Step 3: Containerizing the Frontend (Nginx/Phaser)
The frontend doesn't need Python to run; it just needs a blazing-fast static web server like Nginx, which will also act as our reverse proxy to fix cross-origin (CORS) issues. 

Create frontend/Dockerfile

```
# frontend/Dockerfile
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy our custom Nginx proxy configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the Phaser.js game files into the web root
COPY . /usr/share/nginx/html

# Expose standard HTTP port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

## Step 4: Create a Custom Docker Network
For the API to find the Database, and for Nginx to find the API, they must all live on the same internal virtual network.

```
docker network create mario-network
```

## Step 5: Build & Run the 3-Tier Architecture Manually

### Tier 1: Database
The Database Build the image from your new Dockerfile and run it, assigning it the very specific internal DNS name --name mongodb.

```
docker build -t mario-db ./database

docker run -d --name mongodb --network mario-network -p 27017:27017 mario-db
```

### Tier 2: Backend
The Backend API Build the Python FastAPI image. Notice that when we run it, we inject the environment variable MONGO_URI=mongodb://mongodb:27017. 

Because they are on the same custom network, Docker's internal DNS will automatically resolve the name mongodb to the database container's internal IP address.

```
docker build -t mario-api ./backend

docker run -d --name api --network mario-network -e MONGO_URI="mongodb://mongodb:27017" -p 8000:8000 mario-api
```

### Tier 3: Frontend
The Frontend Web UI Build the Nginx image and run it. In frontend/nginx.conf file, we tell it to reverse proxy API requests to http://api:8000. Because we name this container api on the network step above, the proxy natively works.

```
docker build -t mario-web ./frontend

docker run -d --name web --network mario-network -p 8081:80 mario-web
```

### 4. Seed & Test
Now that all three containers are wired together across your custom mario-network, initialize the database from your host machine:

```
curl.exe -X POST http://localhost:8000/api/levels/seed
```

Open a web browser and go to http://localhost:8081 

Your fully containerized stack is now serving the 10-level Mario application securely.


### (Optional) How to see mangodb table

Run this simple command in your Windows terminal to open an interactive terminal session inside the running database container:
```
docker exec -it mongodb mongosh
```

1. View available databases:
```
show dbs
```
(You will see mario_game listed because our Python API automatically created it).

2. Switch to the Mario database:
```
use mario_game
```
3. List the "tables" (Collections):
```
show collections
```
(You should see collections like levels, players, and scores).

4. View your High Scores! Let's ask the database to print out all the high scores you've earned while testing the game:
```
db.scores.find()
```
(You can also run db.levels.find() to see the massive JSON maps we seeded earlier!)

5. Exit back to Windows: When you are done looking at your data, just type:
```
exit
```


# Test Evidences

to be add ...
