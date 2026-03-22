# MARIO_V00 -- Testing app locally

## A: Undertanding the App

### Once we recived the app from developer team, clone it in your testing environment.

### Undertand the app and compoments with technology used.

- Frontend (UI/Game Engine): HTML5, CSS3, Vanilla JavaScript, Phaser.js (2D Canvas Engine).

- Backend (API Logic): Python 3, FastAPI (Web Framework), Pydantic (Data Validation), Motor (Async Python Driver).

- Database (Persistence): MongoDB 7.0 (NoSQL Document Database).

- Infrastructure: Docker / Docker Compose, Nginx (Web Server & Reverse Proxy) as custom nginx configuration file provided by developers frontend/nginx.config (for reverse proxying API requests)



### Undertand the ports required to implement app.

- Port 80 (TCP): Nginx Frontend. The standard public port used to access the game in a web browser.

- Port 8080 (TCP): Alternative Frontend. Used for local Python testing, and will be required later for secure Kubernetes (GKE) deployments.

- Port 8000 (TCP): FastAPI Backend. Used for internal API traffic between Nginx and the Python application.

- Port 27017 (TCP): MongoDB. The default database port required by the backend to fetch levels and save scores.

### Undertand the requirement.txt

Check and have a look at tools required and its versions:
```
fastapi==0.110.0
uvicorn[standard]==0.27.1
motor==3.3.2
pymongo==4.6.2
pydantic==1.10.17
python-dotenv==1.0.1
python-multipart==0.0.9
```

## B: Test it locally

### Install or make sure you have all required tools installed in your local like mangodb, python3, venv, uvicorn.

### Run commands to test app
Here are the exact terminal commands to test the stack locally without Docker. Open two standard terminals in your project directory: 

1. Terminal 1: Run the Backend API
- Navigate to the /mario_v00/backend, 
- create and activate your Python virtual environment, install dependencies, and start the FastAPI server natively:
```
cd backend
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
Leave this terminal open so the API stays online.

2. Terminal 2: Seed Database & Run Frontend
Open a new terminal. If your backend successfully connected to a database, you must first seed the 10 level files into it using this curl command:

```
curl.exe -X POST http://127.0.0.1:8000/api/levels/seed
```
Once seeded, navigate to the frontend folder and start Python's built-in web server to act as your local "Nginx":

```
cd frontend
python -m http.server 8080 --bind 127.0.0.1
```
3. Step 3: Play in the Browser

Open Chrome or Edge and navigate to http://127.0.0.1:8080.

Press Ctrl + Shift + R to force your browser to fetch the raw files directly from your folder rather than using an old cache.

Your local Javascript files will automatically detect they are running on 127.0.0.1 and route all their API traffic securely to your native 127.0.0.1:8000 Python terminal!


### Test evidences:
to be add ...

