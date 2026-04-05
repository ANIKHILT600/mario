# ==============================================================
# / modules / service_account / main.tf
# ==================================================

resource "google_service_account" "gke_sa"{
    account_id   = "mario-gke-node-sa"
    display_name = "Mario GKE Node SA"
}

resource "google_service_account" "jump_sa"{
    account_id   = "mario-jump-server-sa"
    display_name = "Mario Jump Server SA"
}

resource "google_service_account" "jenkins_sa"{
    account_id   = "mario-jenkins-sa"
    display_name = "Mario Jenkins CI/CD SA"
}