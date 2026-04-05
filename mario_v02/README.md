# MARIO_V02: GCP Infrastructure Setup for APP

## Modular IaC

We are implementing re-usable modules to provision the infrastructure. Below are the resources we are provisioning using terraform:

1. VPC network and subnetwork
2. Firewall rules
3. Service accounts
4. IAM roles
5. VM instance - Jump-server to access GKE and jenkin-server for DevsecOps
6. GKE cluster

## Steps to implement infra

### Create the backend Bucket Securely

In gcp console either create gcs bucket manually or run below command to create new bucket:

```
# 1. Create the bucket with uniform access
gcloud storage buckets create gs://mario-tf-state-491714 --project=mario-491714 --location=asia-south1 --uniform-bucket-level-access

# 2. Enable object versioning (Crucial for disaster recovery!)
gcloud storage buckets update gs://mario-tf-state-491714 --versioning

# 3. Enforce public access prevention (Prevents secrets leaking)
gcloud storage buckets update gs://mario-tf-state-491714 --public-access-prevention

```

Navigate to path "mario\mario_v02\terraform\environments\dev"

1. initialize the terraform

```
terraform init
```

2. validate the terraform code syntax

```
terraform validate
```

3. plan the terraform

```
terraform plan
```

4. apply the changes

```
terraform apply
```

Once ask for confirmation type "yes"

## Validating resources

Validate the resources created as expected in gcp cloud console.

1. Verify jump-server

- log in to jump-server and verify if kubectl already installed

```
kubectl version
```

- Check if able to see cluster
  ```
  gcloud container clusters list
  ```
- Now you need to connect to GKE cluster first

```
gcloud container clusters get-credentials mario-cluster-dev --zone asia-south1-a --project mario-491714 --internal-ip
```

Why the --internal-ip flag? Because you built a highly secure Private Cluster (enable_private_endpoint = true), your cluster completely lacks a public internet-facing IP address. This flag tells gcloud to configure kubectl to talk to the Master Control Plane exclusively over the private Google Cloud network via your Jump Server.

2. Verify jenkins-server
- log in to jump-server and verify if kubectl already installed
```
jenkins --version

helm version

docker ps

trivy --version
```
Note: Tells Terraform "Apply the new firewall rules, apply the new RAM size, and completely destroy/respawn the Jenkins server" all in one go:
```
terraform apply -replace="module.jenkins_vm.google_compute_instance.vm"
```

### Verify Jenkins and sonarqube in browser

Since we explicitly built this infrastructure using Enterprise Best Practices, your Jenkins Server has no Public IP address. This means it is completely invisible to the internet, so you cannot just type an IP address into your browser!

To view the Jenkins and sonarqube Web Dashboard securely, you must create a secure tunnel from your personal computer directly to the private Jenkins VM ports 8080 & 9000 using Google's Identity-Aware Proxy (IAP).

Open two separate terminals on your personal computer/ local:

In Terminal 1 (The Jenkins Tunnel):
```
gcloud compute start-iap-tunnel jenkins-server 8080 --local-host-port=localhost:8080 --zone=asia-south1-a --project=mario-491714
```
In Terminal 2 (The SonarQube Tunnel):
```
gcloud compute start-iap-tunnel jenkins-server 9000 --local-host-port=localhost:9000 --zone=asia-south1-a --project=mario-491714
```
Note: Leave terminals window open. As long as it is running, the tunnel is active.

Check your browser! Open Chrome and navigate to:

http://localhost:8080 (Jenkins Dashboard)
http://localhost:9000 (SonarQube Security Dashboard)

3. Verify other resources in console
 like, artifact repo's, vpc, subnet, firewall, gke cluster etc.

 Note: Make a note of artifact repo's url, we will use same in next step in k8s menifests
  example: 
  1. asia-south1-docker.pkg.dev/mario-491714/mario-backend-repo
  2. asia-south1-docker.pkg.dev/mario-491714/mario-frontend-repo         


## Security Standards Implemented

1. **Private GKE Cluster:** No public IPs on worker nodes or the Control Plane (master endpoint).
2. **Jump Server (Bastion Host):** A fully isolated VM with no public internet access. We install `kubectl` and `terraform` via a `userdata.sh` script, allowing you to administrate the cluster wholly from inside this secure VM.
3. **Identity-Aware Proxy (IAP):** SSH access to the Jump Server is only legal via Google's secure IAP networking tunnel.
4. **Least Privilege Identity:** We dynamically create dedicated Service Accounts rather than using the perilous default Compute Engine account. Workload Identity is natively bound into the GKE clusters.
5. **Decoupled Architecture:** VPCs, Firewalls, VMs, IAM, and GKE configurations are stored as highly reusable independent Terraform modules.


## Steps to implement infra

Navigate to path "mario\mario_v02\terraform\environments\dev"  

1. initialize the terraform
```
terraform init
```

2. validate the terraform code syntax
```
terraform validate
```

3. plan the terraform
```
terraform plan
```

4. apply the changes
```
terraform apply
```
Once ask for confirmation type "yes"

## Validating resources

Validate the resources created as expected in gcp cloud console.

1. Verify jump-server

- log in to jump-server and verify if kubectl already installed
```
kubectl version
```
- Now you need to connect to GKE cluster first
```
gcloud container clusters get-credentials mario-cluster-dev --zone asia-south1-a --project mario-491714 --internal-ip
```

Why the --internal-ip flag? Because you built a highly secure Private Cluster (enable_private_endpoint = true), your cluster completely lacks a public internet-facing IP address. This flag tells gcloud to configure kubectl to talk to the Master Control Plane exclusively over the private Google Cloud network via your Jump Server.

2. Verify other resources in console



## Security Standards Implemented

1. **Private GKE Cluster:** No public IPs on worker nodes or the Control Plane (master endpoint).
2. **Jump Server (Bastion Host):** A fully isolated VM with no public internet access. We install `kubectl` and `terraform` via a `userdata.sh` script, allowing you to administrate the cluster wholly from inside this secure VM.
3. **Identity-Aware Proxy (IAP):** SSH access to the Jump Server is only legal via Google's secure IAP networking tunnel.
4. **Least Privilege Identity:** We dynamically create dedicated Service Accounts rather than using the perilous default Compute Engine account. Workload Identity is natively bound into the GKE clusters.
5. **Decoupled Architecture:** VPCs, Firewalls, VMs, IAM, and GKE configurations are stored as highly reusable independent Terraform modules.
