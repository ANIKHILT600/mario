# MARIO_V02: Enterprise GCP Infrastructure Setup

This repository phase manages a strict, production-level Google Cloud architecture using modular Terraform.

## Security Standards Implemented

1. **Private GKE Cluster:** No public IPs on worker nodes or the Control Plane (master endpoint).
2. **Jump Server (Bastion Host):** A fully isolated VM with no public internet access. We install `kubectl` and `terraform` via a `userdata.sh` script, allowing you to administrate the cluster wholly from inside this secure VM.
3. **Identity-Aware Proxy (IAP):** SSH access to the Jump Server is only legal via Google's secure IAP networking tunnel.
4. **Least Privilege Identity:** We dynamically create dedicated Service Accounts rather than using the perilous default Compute Engine account. Workload Identity is natively bound into the GKE clusters.
5. **Decoupled Architecture:** VPCs, Firewalls, VMs, IAM, and GKE configurations are stored as highly reusable independent Terraform modules.