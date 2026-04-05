# ==============================================================
# / modules / firewall / main.tf
# ==================================================

resource "google_compute_firewall" "allow_iap_ssh"{
    name            = "allow-iap-ssh-tunnel"
    network         = var.network_id

    allow {
        protocol    = "tcp"
        ports       = ["22", "8080", "9000"]
    }

    source_ranges   = ["35.235.240.0/20"]
    target_tags     = ["gke-jump-server", "jenkins-server"]
}
