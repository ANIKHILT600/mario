# ==============================================================
# / modules / iam / main.tf
# ==================================================

resource "google_project_iam_member" "gke_logging" {
    project    = var.project_id
    role       = "roles/logging.logWriter"
    member     = "serviceAccount:${var.gke_sa_email}"
}

resource "google_project_iam_member" "gke_metrics" {
    project    = var.project_id
    role       = "roles/monitoring.metricWriter"
    member     = "serviceAccount:${var.gke_sa_email}"
}

resource "google_project_iam_member" "gke_artifact" {
    project    = var.project_id
    role       = "roles/artifactregistry.reader"
    member     = "serviceAccount:${var.gke_sa_email}"
}

resource "google_project_iam_member" "jump_gke_admin" {
    project    = var.project_id
    role       = "roles/container.admin"
    member     = "serviceAccount:${var.jump_sa_email}"
}

resource "google_project_iam_member" "gke_storage" {
  project      = var.project_id
  role         = "roles/storage.objectViewer"
  member       = "serviceAccount:${var.gke_sa_email}"
}

resource "google_project_iam_member" "jenkins_artifact_writer" {
  project      = var.project_id
  role         = "roles/artifactregistry.writer"
  member       = "serviceAccount:${var.jenkins_sa_email}"
}

resource "google_project_iam_member" "jenkins_gke_developer" {
  project      = var.project_id
  role         = "roles/container.developer"
  member       = "serviceAccount:${var.jenkins_sa_email}"
}
