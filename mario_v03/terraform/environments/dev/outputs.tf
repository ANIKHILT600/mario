output "frontend_artifact_registry_url" {
  description = "The base URL for your frontend Docker images"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${var.frontend_repo_name}"
}

output "backend_artifact_registry_url" {
  description = "The base URL for your backend Docker images"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${var.backend_repo_name}"
}

output "gke_cluster_name" {
  description = "The name of your GKE cluster to connect to"
  value       = var.gke_cluster_name
}
