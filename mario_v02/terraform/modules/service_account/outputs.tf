output "gke_sa_email" {
    value  = google_service_account.gke_sa.email
}

output "jump_sa_email" {
    value  = google_service_account.jump_sa.email
}

output "jenkins_sa_email" {
    value  = google_service_account.jenkins_sa.email
}