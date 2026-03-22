# Containerize the App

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

Create backend/Dockerfile

```
# backend/Dockerfile
FROM python:3.11-slim
WORKDIR /app

# copy and install requirements.txt
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# copy app code to current /app directory in container
COPY . .

# expose the backend api port
EXPOSE 8000

# start the backend (FastAPI engine)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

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
