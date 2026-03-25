output "jump_server_ssh_command" {
  description = "Command to securely access the private Jump Server using Identity-Aware Proxy (IAP) without Public IP"
  value       = "gcloud compute ssh --zone ${var.region}-a gke-jump-server --tunnel-through-iap --project ${var.project_id}"
}

output "gke_credentials_command" {
  description = "Run this INSIDE the jump server to authenticate kubectl against the private GKE cluster"
  value       = "gcloud container clusters get-credentials mario-cluster-dev --region ${var.region} --project ${var.project_id}"
}
