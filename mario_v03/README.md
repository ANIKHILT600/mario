# MARIO_V03: Kubernetes Application Deployment (3-Tier)

This repository phase manages the Kubernetes deployments, services, and ingress rules for a 3-tier application (Database, Backend API, Frontend UI), designed for deployment on Google Kubernetes Engine (GKE) built in v02.

## Kubernetes Architecture (K8s manifests)

- **Database**: MongoDB running internally on `mario-db:27017` behind a ClusterIP
- **Backend API**: Python Uvicorn/FastAPI backend behind a ClusterIP
- **Frontend UI**: Nginx powered UI behind a ClusterIP
- **Ingress**: A single GCE Ingress exposing `/api` traffic to backend and `/` to frontend.

## K8s manifests and local testing

### Step 1: Upload Code to the Jenkins Server
Push your latest mario-game code to GitHub from your local machine, SSH into the Jenkins server, and run git clone https://github.com/ANIKHILT600/mario.git.

### Step 2: Build & Push the Docker Images manually
Inside the Jenkins Server, you will manually build your images and beam them over to your new Google Artifact Registry. Run below commands:

1. Authorize Docker to talk to Google Cloud
```
gcloud auth configure-docker asia-south1-docker.pkg.dev
```

2. Build & Push the Frontend:
```
docker build -t asia-south1-docker.pkg.dev/mario-491714/mario-frontend-repo/frontend:v1 ./frontend  

docker push asia-south1-docker.pkg.dev/mario-491714/mario-frontend-repo/frontend:v1
```

3. Build & Push the Backend:
```
docker build -t asia-south1-docker.pkg.dev/mario-491714/mario-backend-repo/backend:v1 ./backend

docker push asia-south1-docker.pkg.dev/mario-491714/mario-backend-repo/backend:v1
```
Notes: 
1. Liveness & Readiness probes: Kubernetes completely ignores the Dockerfile HEALTHCHECK instruction. Here is why Kubernetes strips out the Docker check and forces you to rewrite it in the backend/deployment.yaml
2. backend/seed-job.yaml file basically seeds the empty database. If you miss this game will work in offline mode.


### Step 3: Update your Deployment YAMLs

Make sure to replace artifact repo's url in k8s/frontend/deployment.yaml and k8s/backend/deployment.yaml files and replace them with the permanent Artifact Registry image paths we  created.

Example:  
1. asia-south1-docker.pkg.dev/mario-491714/mario-backend-repo
2. asia-south1-docker.pkg.dev/mario-491714/mario-frontend-repo   

as

1. image: asia-south1-docker.pkg.dev/mario-491714/mario-frontend-repo/frontend:v1
2. image: asia-south1-docker.pkg.dev/mario-491714/mario-backend-repo/backend:v1

### Step 4: Blast it to GKE!
Once the YAMLs point to the real Artifact images, you will fire them at K8s!

1. Securely connect your Jenkins server's kubectl to the private GKE Master Node
```
gcloud container clusters get-credentials mario-cluster-dev --zone asia-south1-a --project mario-491714 --internal-ip
```
2. Deploy your entire infrastructure
```
kubectl apply -f k8s/database/
kubectl apply -f k8s/backend/
kubectl apply -f k8s/frontend/
kubectl apply -f k8s/ingress/
```

### Step 5: Check in browser
 
1. Look for ingress configuration which will provision one global LB:
 ```
 kubectl get ingress
```
2. get the ADDRESS field IP

3. check on browser http://<ingress-IP>




### Optional k8s commands
- kubectl get all
- kubectl get pod
- kubectl get ingress
- kubectl apply -f deployment.yaml
- kubectl delete deployment mario-frontend
- kubectl describe pod pod_id



### Future Roadmap
**Phase 2 (mario_v04): DNS & HTTPS Security**
- Wait for GKE Ingress to allocate a Static IP.
- Point `tarangan4u.dpdns.org` to the Ingress IP.
- Update `ingress.yaml` to route to the custom domain.
- Implement Google Managed SSL Certificates for HTTPS.

**Phase 3 (mario_v05): Deep Observability**
- Install `kube-prometheus-stack` into the cluster using Helm.
- Monitor CPU, RAM, and application metrics via Grafana dashboards.
