# ==============================================================
# / modules / service_account / main.tf
# ==============================================================
resource "google_service_account" "gke_sa" {
  account_id   = "mario-gke-node-sa"
  display_name = "Mario GKE Node Service Account"
}

resource "google_service_account" "jump_sa" {
  account_id   = "mario-jump-server-sa"
  display_name = "Mario Jump Server Service Account"
}
