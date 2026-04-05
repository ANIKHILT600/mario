# ==============================================================
# / environments / dev / terraform.tfvars
# ==============================================================

# Core Project Settings
project_id       = "mario-491714"
region           = "asia-south1"
zone             = "asia-south1-a"

# Networking & IP Allocations
vpc_name         = "mario-vpc-dev"
vpc_subnet_cidr  = "10.0.0.0/20"
gke_pod_cidr     = "10.1.0.0/16"
gke_svc_cidr     = "10.2.0.0/20"

# Server Configuration
jump_server_machine_type    = "e2-micro"   
jenkins_server_machine_type = "e2-standard-2" 

# GKE Cluster Configuration
gke_cluster_name         = "mario-cluster-dev"
gke_node_machine_type    = "e2-standard-2" # Minimum requirement to run MongoDB/Nginx/API containers stably
gke_node_count           = 1               # Number of worker nodes to spin up

# Security Configurations
# The master endpoint must be highly isolated to a very tiny internal /28 block
gke_master_ipv4_cidr     = "172.16.0.0/28"
# We explicitly whitelist our exact VPC Subnet CIDR so the Jump Server can communicate with the GKE Master
gke_authorized_ipv4_cidr = "10.0.0.0/20"


frontend_repo_name          = "mario-frontend-repo"
backend_repo_name           = "mario-backend-repo"
